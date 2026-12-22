const User = require("../models/user.model");  // Your AuthUser model (where user details are stored)
const AdAccount = require("../models/use.model");  // This is the schema where you want to store ad accounts
const axios = require("axios");

// Helper to find user
const findUser = async (userId) => {
  return await User.findOne({
    $or: [
      { facebookUserId: userId },
      { 'facebook.id': userId },
      { userId: userId },
      { 'instagram.id': userId }
    ]
  });
};

// Helper to get correct access token
const getAccessToken = (user) => {
  if (user.primaryPlatform === 'instagram') {
    return user.instagram?.accessToken;
  }
  return user.facebook?.accessToken || user.accessToken;
};

// Common error handler
const handleError = (res, error, defaultMessage = "An error occurred") => {
  console.error("❌ Error details:", {
    message: error.message,
    response: error.response?.data,
    status: error.response?.status,
    stack: error.stack
  });

  res.status(error.response?.status || 500).json({
    success: false,
    message: error.response?.data?.error?.message || defaultMessage,
    error: error.response?.data?.error || error.message
  });
};

const getAdAccounts = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await findUser(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const accessToken = getAccessToken(user);
    if (!accessToken) return res.status(401).json({ success: false, message: "Access token not found. Please reconnect your account." });

    // Fetch all ad accounts
    const { data } = await axios.get('https://graph.facebook.com/v17.0/me/adaccounts', {
      params: { 
        access_token: accessToken, 
        fields: 'id,name,account_status,currency,amount_spent,balance,business_name,timezone_name,disable_reason' 
      }
    });

    if (!data?.data?.length) {
      return res.status(404).json({ success: false, message: "No ad accounts found" });
    }

    // Format ad accounts
    const formattedAdAccounts = data.data.map(account => ({
      platform: user.primaryPlatform,
      userId: user.userId,
      name: user.name || "Unknown",
      email: user.email || "N/A",
      accessToken,
      adAccountId: account.id,
      adAccountName: account.name,
      adAccountStatus: account.account_status,
      currency: account.currency,
      amountSpent: account.amount_spent,
      balance: account.balance,
      businessName: account.business_name,
      timezone: account.timezone_name
    }));

    // Insert all ad accounts without checking for duplicates
    await AdAccount.insertMany(formattedAdAccounts, { ordered: false });

    res.json({
      success: true,
      adAccounts: formattedAdAccounts
    });
  } catch (error) {
    handleError(res, error, "Failed to fetch ad accounts");
  }
};

// Get Specific Ad Account Details (fetches directly from Facebook API — not DB)
const getSpecificAdAccount = async (req, res) => {
  try {
    const { userId, adAccountId } = req.params;
    const user = await findUser(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const accessToken = getAccessToken(user);
    if (!accessToken) return res.status(401).json({ success: false, message: "Access token not found. Please reconnect your account." });

    const { data } = await axios.get(`https://graph.facebook.com/v17.0/${adAccountId}`, {
      params: { access_token: accessToken, fields: 'id,name,account_status,currency,amount_spent,balance,business_name,timezone_name,funding_source_details,created_time,timezone_offset_hours_utc,owner,capabilities,is_prepay_account,spend_cap,disable_reason' }
    });

    const adAccountDetails = {
      id: data.id,
      name: data.name,
      status: data.account_status,
      currency: data.currency,
      amountSpent: data.amount_spent,
      balance: data.balance,
      businessName: data.business_name,
      timezone: data.timezone_name,
      createdTime: data.created_time,
      timezoneOffset: data.timezone_offset_hours_utc,
      owner: data.owner,
      capabilities: data.capabilities,
      isPrepayAccount: data.is_prepay_account,
      spendCap: data.spend_cap,
      disableReason: data.disable_reason,
      fundingSourceDetails: data.funding_source_details
    };

    res.json({ success: true, adAccount: adAccountDetails });
  } catch (error) {
    handleError(res, error, "Failed to fetch ad account details");
  }
};

// Verify Ad Account Access
const verifyAdAccount = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await findUser(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const accessToken = getAccessToken(user);
    if (!accessToken) return res.status(401).json({ success: false, message: "Access token not found. Please reconnect your account." });

    const { data } = await axios.get('https://graph.facebook.com/v17.0/me/adaccounts', {
      params: { access_token: accessToken, fields: 'id,name' }
    });

    res.json({
      success: true,
      verified: !!data.data?.length,
      message: "Ad account access verified",
      accounts: data.data
    });
  } catch (error) {
    handleError(res, error, "Failed to verify ad account access");
  }
};

// Remove Ad Account (removes from AdAccount collection, not from Facebook itself)
const removeAdAccount = async (req, res) => {
  try {
    const { userId, adAccountId } = req.params;

    const result = await AdAccount.deleteOne({ userId, adAccountId });
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: "Ad account not found or already removed" });
    }

    res.json({ success: true, message: `Ad account ${adAccountId} removed successfully` });
  } catch (error) {
    handleError(res, error, "Failed to remove ad account");
  }
};

// Debug User Data (unchanged - still checking AuthUser collection)
const checkUserData = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await findUser(userId);
    const allUsers = await User.find().limit(5);

    res.json({
      success: true,
      searchedId: userId,
      foundUser: user,
      sampleUsers: allUsers
    });
  } catch (error) {
    handleError(res, error, "Failed to check user data");
  }
};

module.exports = {
  getAdAccounts,
  getSpecificAdAccount,
  verifyAdAccount,
  removeAdAccount,
  checkUserData
};
