import dotenv from "dotenv";

if (process.env.NODE_ENV != "production") {
  dotenv.config();
}

const config = {
  port: process.env.PORT || 5000,
  dbURI: process.env.DB_URI,
  jwtSecret: process.env.JWT_SECRET,
  r2: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    bucket: process.env.R2_BUCKET_NAME,
    endpoint: process.env.R2_ENDPOINT,
    sessionToken: process.env.R2_SESSION_TOKEN,
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
};

const requiredConfigKeys = [
  "PORT",
  "DB_URI",
  "JWT_SECRET",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

requiredConfigKeys.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`Missing required config key: ${key}`);
  }
});

export default config;
