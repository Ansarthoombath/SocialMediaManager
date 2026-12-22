const { 
    FACEBOOK_CLIENT_ID, 
    FACEBOOK_CLIENT_SECRET, 
    REDIRECT_URI,
    FRONTEND_REDIRECT_URI 
} = require("../config/db");

const User = require("../models/user.model");
const axios = require("axios");
const AdAccount = require("../models/use.model");
const { removeAdAccount } = require("../controllers/adAccount.controller");
const cookieParser = require("cookie-parser");
const express = require("express");

const app = express();
app.use(cookieParser());

const VALID_PLATFORMS = ["facebook", "instagram"];

// Login - Redirect to Facebook OAuth with platform validation
const login = (req, res) => {
    const { platform } = req.params;

    if (!VALID_PLATFORMS.includes(platform)) {
        return res.status(400).json({ 
            success: false, 
            message: "Invalid platform specified." 
        });
    }

  const authUrl = `https://www.facebook.com/v17.0/dialog/oauth?client_id=${FACEBOOK_CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&scope=public_profile&response_type=code&state=${platform}`;

    console.log(`🔗 Redirecting to Facebook OAuth: ${authUrl}`);
    res.redirect(authUrl);
};

// Callback - Handle Facebook OAuth Response
const callback = async (req, res) => {
    console.log("🔄 Callback received:", req.query);

    const { code, state: platform } = req.query;

    if (!code) {
        console.log("❌ No code received in callback");
        return res.redirect(`${FRONTEND_REDIRECT_URI}?error=no_code`);
    }

    if (!platform || !VALID_PLATFORMS.includes(platform)) {
        console.log(`❌ Invalid or missing platform in callback: ${platform}`);
        return res.redirect(`${FRONTEND_REDIRECT_URI}?error=invalid_platform`);
    }

    try {
        // Exchange the code for an access token
        const tokenResponse = await axios.get("https://graph.facebook.com/v17.0/oauth/access_token", {
            params: {
                client_id: FACEBOOK_CLIENT_ID,
                redirect_uri: REDIRECT_URI,
                client_secret: FACEBOOK_CLIENT_SECRET,
                code: code,
            },
        });

        const accessToken = tokenResponse.data.access_token;
        console.log("✅ Received access token from Facebook");

        let userData;

        if (platform === 'instagram') {
            // First get the Facebook user ID to find Instagram account
            const fbUserResponse = await axios.get("https://graph.facebook.com/v17.0/me", {
                params: { 
                    fields: "id,name,email,picture", 
                    access_token: accessToken 
                }
            });

            // Get Instagram Business Account details
            const igAccountResponse = await axios.get(`https://graph.facebook.com/v17.0/${fbUserResponse.data.id}/accounts`, {
                params: {
                    access_token: accessToken
                }
            });

            // Get the first page's Instagram account
            const page = igAccountResponse.data.data[0];
            if (!page) {
                throw new Error('No Facebook Page found. Please create a Facebook Page first.');
            }

            // Get Instagram account using page access token
            const igBusinessResponse = await axios.get(`https://graph.facebook.com/v17.0/${page.id}`, {
                params: {
                    fields: 'instagram_business_account{id,name,username,profile_picture_url,followers_count,follows_count,media_count}',
                    access_token: page.access_token
                }
            });

            if (!igBusinessResponse.data.instagram_business_account) {
                throw new Error('No Instagram Business Account found. Please connect your Instagram account to your Facebook Page.');
            }

            const igAccount = igBusinessResponse.data.instagram_business_account;
            userData = {
                id: igAccount.id,
                name: igAccount.name || igAccount.username,
                email: fbUserResponse.data.email || 'N/A',
                picture: {
                    data: {
                        url: igAccount.profile_picture_url || fbUserResponse.data.picture?.data?.url
                    }
                },
                username: igAccount.username,
                mediaCount: igAccount.media_count,
                followersCount: igAccount.followers_count,
                followsCount: igAccount.follows_count,
                pageAccessToken: page.access_token
            };

            console.log("✅ Received Instagram Business Account data:", igAccount.username);
        } else {
            // Fetch Facebook user details
            const userResponse = await axios.get("https://graph.facebook.com/me", {
                params: { 
                    fields: "id,name,email,picture", 
                    access_token: accessToken 
                },
            });
            userData = userResponse.data;
            console.log(`✅ Received Facebook user data: ${userData.id}`);
        }

        // Save or update user in the database
        let user = await User.findOne({ 
            $or: [
                { userId: userData.id },
                { "facebook.id": userData.id },
                { "instagram.id": userData.id }
            ]
        });

        if (!user) {
            const newUser = {
                userId: userData.id,
                name: userData.name,
                email: userData.email || 'N/A',
                primaryPlatform: platform,
                accessToken: accessToken  // Store access token at root level
            };

            if (platform === 'facebook') {
                newUser.facebook = {
                    id: userData.id,
                    name: userData.name,
                    email: userData.email,
                    profilePicture: userData.picture?.data?.url,
                    accessToken: accessToken
                };
            } else if (platform === 'instagram') {
                newUser.instagram = {
                    id: userData.id,
                    name: userData.name,
                    username: userData.username,
                    profilePicture: userData.picture?.data?.url,
                    accessToken: userData.pageAccessToken || accessToken,
                    mediaCount: userData.mediaCount,
                    followersCount: userData.followersCount,
                    followsCount: userData.followsCount
                };
            }

            user = new User(newUser);
            await user.save();
            console.log("✅ Created new user in database");
        } else {
            if (platform === 'facebook') {
                user.facebook = {
                    id: userData.id,
                    name: userData.name,
                    email: userData.email,
                    profilePicture: userData.picture?.data?.url,
                    accessToken: accessToken
                };
                if (user.primaryPlatform === 'facebook') {
                    user.name = userData.name;
                    user.email = userData.email || user.email;
                    user.accessToken = accessToken;  // Update root level access token
                }
            } else if (platform === 'instagram') {
                user.instagram = {
                    id: userData.id,
                    name: userData.name,
                    username: userData.username,
                    profilePicture: userData.picture?.data?.url,
                    accessToken: userData.pageAccessToken || accessToken,
                    mediaCount: userData.mediaCount,
                    followersCount: userData.followersCount,
                    followsCount: userData.followsCount
                };
                if (user.primaryPlatform === 'instagram') {
                    user.name = userData.name;
                    user.accessToken = userData.pageAccessToken || accessToken;  // Update root level access token
                }
            }
            
            await user.save();
            console.log("✅ Updated existing user in database");
        }

        // Set secure cookie with access token
        res.cookie("facebook_access_token", accessToken, {
            httpOnly: true,
            secure: true,      // Required for cross-origin
            maxAge: 3600000,  // 1 hour
            sameSite: 'none'  // Required for cross-origin
        });

        // Create minimal success data for URL to avoid length issues
        const urlData = {
            success: true,
            userId: user.userId,
            name: user.name,
            platform: user.primaryPlatform
        };

        // Ensure frontend URL is properly formatted
        let frontendUrl = FRONTEND_REDIRECT_URI;
        if (frontendUrl.endsWith('/')) {
            frontendUrl = frontendUrl.slice(0, -1);
        }

        // Create the redirect URL with minimal data
        const encodedData = encodeURIComponent(JSON.stringify(urlData));
        const redirectUrl = `${frontendUrl}?loginSuccess=true&userData=${encodedData}`;

        console.log("Redirecting to:", redirectUrl);
        return res.redirect(redirectUrl);

    } catch (error) {
        console.error(`❌ Callback error: ${error.message}`);

        if (error.response) {
            console.error("📌 Facebook API Error:", error.response.data);
        }

        // Create error response
        const errorData = {
            success: false,
            message: error.message
        };

        // Ensure frontend URL is properly formatted
        let frontendUrl = FRONTEND_REDIRECT_URI;
        if (frontendUrl.endsWith('/')) {
            frontendUrl = frontendUrl.slice(0, -1);
        }

        // Create the error redirect URL with minimal data
        const encodedError = encodeURIComponent(JSON.stringify(errorData));
        const errorUrl = `${frontendUrl}?loginSuccess=false&error=${encodedError}`;

        console.log("Redirecting with error:", errorUrl);
        return res.redirect(errorUrl);
    }
};

// Check if user is logged in
const checkLoginStatus = async (req, res) => {
    const { facebook_access_token } = req.cookies;

    if (!facebook_access_token) {
        return res.status(401).json({
            success: false,
            message: "Not logged in."
        });
    }

    try {
        // Verify the access token with Facebook
        const userResponse = await axios.get("https://graph.facebook.com/me", {
            params: { 
                fields: "id", 
                access_token: facebook_access_token 
            }
        });

        // Find user in database
        const user = await User.findOne({ 
            $or: [
                { userId: userResponse.data.id },
                { "facebook.id": userResponse.data.id },
                { "instagram.id": userResponse.data.id }
            ]
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found in database."
            });
        }

        return res.status(200).json({
            success: true,
            message: "User is logged in.",
            user: {
                userId: user.userId,
                name: user.name,
                email: user.email,
                primaryPlatform: user.primaryPlatform,
                facebook: user.facebook ? {
                    id: user.facebook.id,
                    name: user.facebook.name,
                    email: user.facebook.email,
                    profilePicture: user.facebook.profilePicture
                } : null,
                instagram: user.instagram ? {
                    id: user.instagram.id,
                    name: user.instagram.name,
                    username: user.instagram.username,
                    profilePicture: user.instagram.profilePicture,
                    mediaCount: user.instagram.mediaCount,
                    followersCount: user.instagram.followersCount,
                    followsCount: user.instagram.followsCount
                } : null
            }
        });
    } catch (error) {
        console.error("Error checking login status:", error);
        return res.status(401).json({
            success: false,
            message: "Invalid or expired access token."
        });
    }
};

// Delete user and revoke permissions
const deleteUser = async (req, res) => {
    const { userId } = req.params;

    try {
        const user = await User.findOne({ userId });

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Find and remove all Ad Accounts
        const adAccounts = await AdAccount.find({ userId });

        if (adAccounts.length > 0) {
            for (const adAccount of adAccounts) {
                await removeAdAccount(userId, adAccount.adAccountId);
            }
            await AdAccount.deleteMany({ userId });
        }

        // Revoke Facebook permissions
        if (user.accessToken) {
            try {
                await axios.delete(`https://graph.facebook.com/v17.0/me/permissions`, {
                    params: { access_token: user.accessToken }
                });
            } catch (fbError) {
                console.error("Error revoking Facebook permissions:", fbError.message);
            }
        }

        // Remove user and clear cookie
        await User.findOneAndDelete({ userId });
        res.clearCookie("facebook_access_token");

        return res.json({
            success: true,
            message: "User and all linked Ad Accounts removed successfully",
            facebookDisconnected: true, // 🔥 Send this so frontend knows!
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Error deleting user", error: error.message });
    }
};
module.exports = {
    login,
    callback,
    checkLoginStatus,
    deleteUser
};
