
const crypto = require("crypto");

const ALGORITHM = "aes-256-gcm";

const getKey = () => {
  const key = process.env.FACEBOOK_TOKEN_ENCRYPTION_KEY;

  if (!key || !/^[0-9a-fA-F]{64}$/.test(key)) {
    throw new Error(
      "FACEBOOK_TOKEN_ENCRYPTION_KEY must be a 64-character hex key"
    );
  }

  return Buffer.from(key, "hex");
};

const encryptToken = (token) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);

  const encrypted = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString("hex"),
    authTag.toString("hex"),
    encrypted.toString("hex"),
  ].join(":");
};

const decryptToken = (encryptedToken) => {
  const [ivHex, authTagHex, encryptedHex] = encryptedToken.split(":");

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    getKey(),
    Buffer.from(ivHex, "hex")
  );

  decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

  return Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, "hex")),
    decipher.final(),
  ]).toString("utf8");
};

module.exports = { encryptToken, decryptToken };
