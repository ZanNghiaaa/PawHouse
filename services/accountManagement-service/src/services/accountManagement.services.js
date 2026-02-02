const User = require("../models/User.js");
const mongoose = require("mongoose");

// Try to load Veterinarian model if it exists
let Veterinarian = null;
try {
    Veterinarian = require("../models/veterinarian.model.js");
} catch (e) {
    // Veterinarian model doesn't exist, that's okay
    console.log("Veterinarian model not found, skipping veterinarian-specific logic");
}

// Helper function to get name from user
const getUserName = (user) => {
    return user.profile?.fullName || user.name || user.email?.split('@')[0] || 'Unknown';
};

// Helper function to get role from user (handle both single role and roles array)
const getUserRole = (user) => {
    if (user.role) {
        return user.role;
    }
    if (user.roles && user.roles.length > 0) {
        // Map old roles to new roles
        const roleMap = {
            'customer': 'user',
            'admin': 'admin',
            'staff': 'staff'
        };
        return roleMap[user.roles[0]] || 'user';
    }
    return 'user';
};

// Helper to determine status from user object (handling mixed schemas)
const getUserStatus = (user) => {
    if (user.status) {
        if (user.status === 'deleted') return 'inactive';
        return user.status; // active, banned
    }
    // Fallback for legacy
    if (user.is_deleted) return 'inactive';
    if (user.is_banned) return 'banned';
    return 'active';
};

const getAccountsService = async (query = {}) => {
    const { search, role, status, page = 1, limit = 8 } = query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build filter
    const filter = {};
    const searchConditions = [];
    const roleConditions = [];

    if (search) {
        searchConditions.push(
            { "profile.fullName": { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } }
        );
    }

    if (role && role !== "all") {
        // Handle both single role field and roles array
        // Map new roles to old roles for backward compatibility
        const roleMap = {
            'user': 'customer',
            'admin': 'admin',
            'staff': 'staff',
            'veterinarian': 'veterinarian'
        };
        const oldRole = roleMap[role] || role;

        // Check both role field and roles array
        roleConditions.push(
            { role: role },
            { roles: oldRole },
            { roles: role }
        );
    }

    // Combine conditions
    if (searchConditions.length > 0 && roleConditions.length > 0) {
        filter.$and = [
            { $or: searchConditions },
            { $or: roleConditions }
        ];
    } else if (searchConditions.length > 0) {
        filter.$or = searchConditions;
    } else if (roleConditions.length > 0) {
        filter.$or = roleConditions;
    }

    if (status && status !== "all") {
        if (status === "active") {
            // Check status field OR legacy fields if status is missing
            filter.$or = [
                { status: "active" },
                { status: { $exists: false }, is_banned: false, is_deleted: false }
            ];
            // If explicit status field is used in backend, we should prioritize it.
            // Simplified:
            filter.status = "active";
        } else if (status === "banned") {
            filter.status = "banned";
        } else if (status === "inactive") {
            filter.status = "deleted";
        }
    }

    // Fetch paginated accounts
    // Select both sets of fields to be safe
    const accounts = await User.find(filter)
        .select("email profile roles role status is_banned is_deleted createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean();

    // Map to frontend format
    const formattedAccounts = accounts.map((user) => ({
        id: user._id.toString(),
        name: getUserName(user),
        email: user.email,
        role: getUserRole(user),
        status: getUserStatus(user),
        is_deleted: user.status === 'deleted' || user.is_deleted,
        createdAt: user.createdAt,
    }));

    // Get total count for pagination
    const totalItems = await User.countDocuments(filter);

    return {
        accounts: formattedAccounts,
        pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalItems / parseInt(limit)),
            totalItems,
            itemsPerPage: parseInt(limit),
        },
    };
};

const getAccountDetailService = async (userId) => {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid user ID format!");
    }

    const user = await User.findOne({ _id: userId })
        .select("email profile roles role status is_banned is_deleted createdAt")
        .lean();

    if (!user) {
        throw new Error("Account not found!");
    }

    return {
        id: user._id.toString(),
        name: getUserName(user),
        email: user.email,
        role: getUserRole(user),
        status: getUserStatus(user),
        is_deleted: user.status === 'deleted' || user.is_deleted,
        createdAt: user.createdAt,
    };
};

const updateRoleService = async (userId, newRole) => {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid user ID format!");
    }

    const validRoles = ["user", "admin", "staff", "veterinarian"];
    if (!validRoles.includes(newRole)) {
        throw new Error("Invalid role!");
    }

    try {
        // Map new roles to old roles for backward compatibility
        const roleMapping = {
            'user': 'customer',
            'admin': 'admin',
            'staff': 'staff',
            'veterinarian': 'veterinarian'
        };

        const oldRole = roleMapping[newRole] || newRole;

        // Update user
        // We use { status: { $ne: 'deleted' } } instead of is_deleted: false
        const user = await User.findOneAndUpdate(
            {
                _id: userId,
                status: { $ne: 'deleted' }
            },
            {
                role: newRole,
                roles: [oldRole]  // Update roles array for backward compatibility
            },
            { new: true }
        ).select("email profile roles role status is_banned is_deleted createdAt");

        if (!user) {
            throw new Error("Account not found!");
        }

        // Veterinarian logic
        if (newRole === "veterinarian" && Veterinarian) {
            try {
                const existingVet = await Veterinarian.findOne({ user_id: userId });
                if (!existingVet) {
                    const newVet = new Veterinarian({
                        user_id: userId,
                        specialty: "",
                        years_experience: 0,
                        bio: "",
                        is_active: true,
                    });
                    await newVet.save();
                }
            } catch (error) {
                console.log("Could not create veterinarian record:", error.message);
            }
        }

        return {
            id: user._id.toString(),
            name: getUserName(user),
            email: user.email,
            role: getUserRole(user),
            status: getUserStatus(user),
            createdAt: user.createdAt,
        };
    } catch (error) {
        console.error("Error in updateRoleService:", error);
        throw error;
    }
};

const updateBanStatusService = async (userId, banStatus) => {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid user ID format!");
    }

    const isBanned = banStatus === "banned";
    const newStatus = isBanned ? 'banned' : 'active';

    // Update both is_banned (legacy) and status (new)
    const user = await User.findOneAndUpdate(
        {
            _id: userId,
            status: { $ne: 'deleted' }
        },
        {
            is_banned: isBanned,
            status: newStatus
        },
        { new: true }
    ).select("email profile roles role status is_banned is_deleted createdAt");

    if (!user) {
        throw new Error("Account not found!");
    }

    return {
        id: user._id.toString(),
        name: getUserName(user),
        email: user.email,
        role: getUserRole(user),
        status: getUserStatus(user),
        createdAt: user.createdAt,
    };
};

module.exports = {
    getAccountsService,
    getAccountDetailService,
    updateRoleService,
    updateBanStatusService,
};