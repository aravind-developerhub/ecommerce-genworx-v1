const express = require('express');
const router = express.Router();
const {
    getUserProfile,
    updateUserProfile,
    getUserAddresses,
    addAddress,
    updateAddress,
    deleteAddress
} = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes here are protected
router.use(authMiddleware);

// Profile Routes
router.route('/:id').get(getUserProfile).put(updateUserProfile);

// Address Routes
router.route('/:id/addresses').get(getUserAddresses).post(addAddress);
router.route('/addresses/:addressId').put(updateAddress).delete(deleteAddress);

module.exports = router;