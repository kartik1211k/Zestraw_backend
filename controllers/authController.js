const User = require('../models/User');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
    try {
        const { fullName, email, password, accountType, phoneNumber } = req.body;

        // Validation - Email is optional, Phone is mandatory
        if (!fullName || !password || !accountType || !phoneNumber) {
            return res.status(400).json({ success: false, error: req.t('validation.missingRegisterFields') });
        }

        // Check if user already exists (Phone is mandatory, Email is checked only if provided)
        const query = { $or: [{ phoneNumber }] };
        if (email) {
            query.$or.push({ email });
        }

        const userExists = await User.findOne(query);

        if (userExists) {
            const field = userExists.phoneNumber === phoneNumber ? req.t('fields.phoneNumber') : req.t('fields.email');
            return res.status(409).json({ success: false, error: req.t('auth.fieldExists', { field }) });
        }

        // Create user
        const user = await User.create({
            fullName,
            email,
            password,
            accountType,
            phoneNumber
        });

        res.status(201).json({
            success: true,
            message: req.t('auth.accountCreated')
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
    try {
        const { identifier, password } = req.body;

        // Validate identifier & password
        if (!identifier || !password) {
            return res.status(400).json({ success: false, error: req.t('auth.provideIdentifierPassword') });
        }

        // Check for user (Email or Phone)
        const user = await User.findOne({
            $or: [
                { email: identifier },
                { phoneNumber: identifier }
            ]
        }).select('+password');

        if (!user) {
            return res.status(404).json({ success: false, error: req.t('auth.userNotRegistered') });
        }

        // Check if password matches
        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            return res.status(401).json({ success: false, error: req.t('auth.invalidCredentials') });
        }

        // Create token
        const token = user.getSignedJwtToken();

        res.status(200).json({
            success: true,
            token,
            data: {
                fullName: user.fullName,
                email: user.email,
                accountType: user.accountType,
                shippingAddress: user.shippingAddress
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, error: req.t('auth.provideEmail') });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ success: false, error: req.t('auth.userNotFoundByEmail') });
        }

        // Get reset token
        const resetToken = crypto.randomBytes(32).toString('hex');

        // Set fields on user object
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpire = Date.now() + 3600000; // 1 hour

        // Save user (bypass validation for other fields like password)
        await user.save({ validateBeforeSave: false });

        // Create reset url
        const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    .email-container {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        max-width: 600px;
                        margin: 0 auto;
                        background-color: #fcfaf8;
                        border-radius: 4px;
                        overflow: hidden;
                        border: 1px solid #e2e8f0;
                        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                    }
                    .header {
                        background-color: #f59e0b;
                        padding: 40px 20px;
                        text-align: center;
                    }
                    .logo-text {
                        color: white;
                        font-size: 32px;
                        font-weight: 800;
                        letter-spacing: -0.025em;
                        margin: 0;
                        text-transform: uppercase;
                    }
                    .content {
                        padding: 40px 30px;
                        background-color: white;
                    }
                    .title {
                        color: #1e293b;
                        font-size: 24px;
                        font-weight: 700;
                        margin-bottom: 20px;
                    }
                    .greeting {
                        color: #475569;
                        font-size: 16px;
                        margin-bottom: 24px;
                    }
                    .message {
                        color: #475569;
                        font-size: 16px;
                        line-height: 1.6;
                        margin-bottom: 32px;
                    }
                    .button-container {
                        text-align: center;
                        margin-bottom: 32px;
                    }
                    .button {
                        background-color: #f59e0b;
                        color: white !important;
                        padding: 16px 32px;
                        text-decoration: none;
                        border-radius: 12px;
                        font-weight: 600;
                        font-size: 16px;
                        display: inline-block;
                        transition: background-color 0.2s;
                    }
                    .footer {
                        background-color: #f8fafc;
                        padding: 30px;
                        text-align: center;
                        border-top: 1px solid #e2e8f0;
                    }
                    .footer-text {
                        color: #94a3b8;
                        font-size: 13px;
                        line-height: 1.5;
                    }
                    .link-fallback {
                        word-break: break-all;
                        color: #f59e0b;
                        font-size: 14px;
                    }
                </style>
            </head>
            <body>
                <div class="email-container">
                    <div class="header">
                        <h1 class="logo-text">ZESTRAW</h1>
                    </div>
                    <div class="content">
                        <h2 class="title">${req.t('email.resetTitle')}</h2>
                        <p class="greeting">${req.t('email.resetGreeting', { name: user.fullName })}</p>
                        <p class="message">
                            ${req.t('email.resetBody')}
                        </p>
                        <div class="button-container">
                            <a href="${resetUrl}" class="button">${req.t('email.resetButton')}</a>
                        </div>
                        <p class="footer-text" style="margin-top: 20px;">
                            ${req.t('email.resetExpiry')}
                        </p>
                    </div>
                    <div class="footer">
                        <p class="footer-text">
                            ${req.t('email.footerHelp')}<br><br>
                            ${req.t('email.footerRights', { year: new Date().getFullYear() })}<br>
                            ${req.t('email.footerTagline')}
                        </p>
                        <p class="footer-text" style="margin-top: 20px; font-size: 11px;">
                            ${req.t('email.footerFallback')}<br>
                            <span class="link-fallback">${resetUrl}</span>
                        </p>
                    </div>
                </div>
            </body>
            </html>
        `;

        const textContent = req.t('email.resetText', { name: user.fullName, url: resetUrl });

        try {
            await sendEmail({
                email: user.email,
                subject: req.t('email.resetSubject'),
                message: textContent,
                html: htmlContent
            });

            res.status(200).json({ success: true, data: req.t('email.sent') });
        } catch (err) {
            console.error('Email send error:', err);
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;

            return res.status(500).json({ success: false, error: req.t('email.couldNotSend') });
        }
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Reset password
// @route   PUT /api/auth/reset-password/:resetToken
// @access  Public
exports.resetPassword = async (req, res, next) => {
    try {
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({ success: false, error: req.t('auth.provideNewPassword') });
        }

        // Get hashed token
        const resetPasswordToken = req.params.resetToken

        const user = await User.findOne({
            resetPasswordToken
        });

        if (!user) {
            return res.status(400).json({ success: false, error: req.t('auth.invalidResetToken') });
        }

        if (user.resetPasswordExpire < Date.now()) {
            return res.status(400).json({ success: false, error: req.t('auth.resetTokenExpired') });
        }

        // Set new password
        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save({ validateBeforeSave: false });

        res.status(200).json({
            success: true,
            data: req.t('auth.passwordResetSuccess')
        });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Update password
// @route   PUT /api/auth/update-password
// @access  Private
exports.updatePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ success: false, error: req.t('auth.provideCurrentNewPassword') });
        }

        const user = await User.findById(req.user.id).select('+password');

        if (!user) {
            return res.status(404).json({ success: false, error: req.t('auth.userNotFound') });
        }

        // Check current password
        const isMatch = await user.matchPassword(currentPassword);
        if (!isMatch) {
            return res.status(401).json({ success: false, error: req.t('auth.incorrectCurrentPassword') });
        }

        // Set new password
        user.password = newPassword;
        await user.save();

        res.status(200).json({
            success: true,
            message: req.t('auth.passwordUpdated')
        });
    } catch (error) {
        console.error('Update password error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/update-profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
    try {
        const { fullName, shippingAddress } = req.body;

        const updateData = {};
        if (fullName) updateData.fullName = fullName;
        if (shippingAddress) updateData.shippingAddress = shippingAddress;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            data: {
                fullName: user.fullName,
                email: user.email,
                phoneNumber: user.phoneNumber,
                accountType: user.accountType,
                shippingAddress: user.shippingAddress
            }
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Update shipping address
// @route   PUT /api/auth/update-address
// @access  Private
exports.updateShippingAddress = async (req, res, next) => {
    try {
        const { address, city, state, zip } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            {
                shippingAddress: { address, city, state, zip }
            },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error('Update address error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error('Get me error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};
