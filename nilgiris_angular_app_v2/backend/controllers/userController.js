const User = require('../models/User');
const Address = require('../models/Address');

/**
 * @desc    Get user profile by ID
 * @route   GET /api/users/:id
 * @access  Private
 */
exports.getUserProfile = async (req, res) => {
    try {
        // req.user.id is from the auth middleware
        if (req.params.id !== req.user.id) {
            return res.status(403).json({ message: 'User not authorized' });
        }
        const user = await User.findById(req.params.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        console.error('Error fetching user profile:', error.message);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/users/:id
 * @access  Private
 */
exports.updateUserProfile = async (req, res) => {
    try {
        if (req.params.id !== req.user.id) {
            return res.status(403).json({ message: 'User not authorized' });
        }
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update customerData fields
        user.customerData.name = req.body.name || user.customerData.name;
        user.customerData.phone = req.body.phone || user.customerData.phone;
        user.customerData.gender = req.body.gender || user.customerData.gender;
        // Email is unique and shouldn't be changed this way without verification
        // user.customerData.email = req.body.email || user.customerData.email;

        const updatedUser = await user.save();
        res.json(updatedUser.customerData);

    } catch (error) {
        console.error('Error updating user profile:', error.message);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Get user addresses
 * @route   GET /api/users/:id/addresses
 * @access  Private
 */
exports.getUserAddresses = async (req, res) => {
    try {
        if (req.params.id !== req.user.id) {
            return res.status(403).json({ message: 'User not authorized' });
        }
        const addresses = await Address.find({ customerId: req.params.id });
        res.json(addresses);
    } catch (error) {
        console.error('Error fetching addresses:', error.message);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Add a new address for a user
 * @route   POST /api/users/:id/addresses
 * @access  Private
 */
exports.addAddress = async (req, res) => {
    try {
        if (req.params.id !== req.user.id) {
            return res.status(403).json({ message: 'User not authorized' });
        }

        const newAddress = new Address({
            ...req.body,
            _id: `addr-${Date.now()}`, // Generate unique ID
            customerId: req.params.id
        });

        const savedAddress = await newAddress.save();
        res.status(201).json(savedAddress);
    } catch (error) {
        console.error('Error adding address:', error.message);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Update an address
 * @route   PUT /api/addresses/:addressId
 * @access  Private
 */
exports.updateAddress = async (req, res) => {
    try {
        const address = await Address.findById(req.params.addressId);

        if (!address) {
            return res.status(404).json({ message: 'Address not found' });
        }
        // Ensure the user owns the address
        if (address.customerId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'User not authorized' });
        }
        const updatedAddress = await Address.findByIdAndUpdate(req.params.addressId, req.body, { new: true });
        res.json(updatedAddress);
    } catch (error) {
        console.error('Error updating address:', error.message);
        res.status(500).json({ message: 'Server Error' });
    }
};

/**
 * @desc    Delete an address
 * @route   DELETE /api/addresses/:addressId
 * @access  Private
 */
exports.deleteAddress = async (req, res) => {
    try {
        const address = await Address.findById(req.params.addressId);
        if (!address) {
            return res.status(404).json({ message: 'Address not found' });
        }
        if (address.customerId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'User not authorized' });
        }
        await address.deleteOne(); // Using deleteOne() instead of remove()
        res.json({ message: 'Address removed' });
    } catch (error) {
        console.error('Error deleting address:', error.message);
        res.status(500).json({ message: 'Server Error' });
    }
};