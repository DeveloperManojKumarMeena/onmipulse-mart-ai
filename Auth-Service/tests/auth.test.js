const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const request = require("supertest");

const testUsers = [];
const redis = {
    exists: jest.fn().mockResolvedValue(0),
    set: jest.fn().mockResolvedValue("OK")
};
const userModel = {
    findOne: jest.fn(query => {
        const user = query.$or
            ? testUsers.find(candidate => query.$or.some(condition =>
                Object.entries(condition).some(([key, value]) => candidate[key] === value)
            ))
            : testUsers.find(candidate => String(candidate._id) === String(query._id));
        const result = Promise.resolve(user
            ? { ...user, fullName: { ...user.fullName } }
            : null);
        result.select = jest.fn(() => result);
        return result;
    }),
    create: jest.fn(async attributes => {
        const user = {
            _id: `test-user-${testUsers.length + 1}`,
            role: attributes.role || "user",
            addresses: [],
            ...attributes
        };
        testUsers.push(user);
        return user;
    })
};

jest.doMock("../src/db/redis", () => redis);
jest.doMock("../src/model/user.model", () => userModel);

const app = require("../src/app");

jest.setTimeout(120000);

const testUser = {
    userName: "testuser",
    email: "test@example.com",
    password: "password123",
    fullName: {
        firstName: "Test",
        lastName: "User"
    }
};

beforeAll(() => {
    process.env.JWT_SECRET = "jest-only-secret";
});

afterEach(async () => {
    testUsers.length = 0;
    userModel.findOne.mockClear();
    userModel.create.mockClear();
    redis.exists.mockClear();
    redis.set.mockClear();
});

describe("Auth API", () => {
    test("registers a user and stores only a hashed password", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send(testUser);

        expect(response.status).toBe(201);
        expect(response.body.user.email).toBe(testUser.email);
        expect(response.body.user).not.toHaveProperty("password");

        const storedUser = testUsers.find(user => user.email === testUser.email);
        expect(storedUser.password).not.toBe(testUser.password);
        await expect(bcrypt.compare(testUser.password, storedUser.password)).resolves.toBe(true);
    });

    test("rejects invalid registration input without creating a user", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({ ...testUser, email: "not-an-email" });

        expect(response.status).toBe(400);
        expect(response.body.errors).toEqual(expect.arrayContaining([
            expect.objectContaining({ path: "email" })
        ]));
        expect(testUsers).toHaveLength(0);
    });

    test("rejects a duplicate username or email", async () => {
        await userModel.create({
            ...testUser,
            password: await bcrypt.hash(testUser.password, 10)
        });

        const response = await request(app)
            .post("/api/auth/register")
            .send(testUser);

        expect(response.status).toBe(409);
        expect(testUsers).toHaveLength(1);
    });

    test("logs in with a valid password and rejects an invalid password", async () => {
        await request(app)
            .post("/api/auth/register")
            .send(testUser)
            .expect(201);

        const loginResponse = await request(app)
            .post("/api/auth/login")
            .send({ email: testUser.email, password: testUser.password });

        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.user.password).toBeNull();
        expect(loginResponse.headers["set-cookie"]).toEqual(
            expect.arrayContaining([expect.stringContaining("token=")])
        );

        const invalidPasswordResponse = await request(app)
            .post("/api/auth/login")
            .send({ email: testUser.email, password: "wrong-password" });

        expect(invalidPasswordResponse.status).toBe(401);
    });

    test("returns the authenticated user's profile and denies requests without a token", async () => {
        const user = await userModel.create({
            ...testUser,
            password: await bcrypt.hash(testUser.password, 10)
        });
        const token = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET
        );

        const profileResponse = await request(app)
            .get("/api/auth/me")
            .set("Cookie", `token=${token}`);

        expect(profileResponse.status).toBe(201);
        expect(profileResponse.body.userInfo.email).toBe(testUser.email);
        expect(redis.exists).toHaveBeenCalledWith(`blacklist: ${token}`);

        const unauthenticatedResponse = await request(app).get("/api/auth/me");
        expect(unauthenticatedResponse.status).toBe(401);
    });

    test("blacklists a logout token through the Redis test double", async () => {
        const token = "test-token";

        const response = await request(app)
            .get("/api/auth/logout")
            .set("Cookie", `token=${token}`);

        expect(response.status).toBe(200);
        expect(redis.set).toHaveBeenCalledWith(
            `blacklist: ${token}`,
            "true",
            "EX",
            24 * 60 * 60
        );
    });
});
