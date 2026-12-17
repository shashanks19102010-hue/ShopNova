process.env.NODE_ENV = "test";
process.env.PORT = "4010";
process.env.WEB_URL = "http://localhost:3000";
process.env.DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/supernova_test?schema=public";
process.env.JWT_ACCESS_SECRET = "test-access-secret-that-is-longer-than-thirty-two-characters";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret-that-is-longer-than-thirty-two-characters";
process.env.RAZORPAY_WEBHOOK_SECRET = "test-razorpay-webhook-secret";
process.env.STRIPE_WEBHOOK_SECRET = "test-stripe-webhook-secret";
