const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Test } = require('@nestjs/testing');
const { Controller, Get, ValidationPipe } = require('@nestjs/common');
const { getModelToken } = require('@nestjs/mongoose');
const { JwtService } = require('@nestjs/jwt');
const { Types } = require('mongoose');
const request = require('supertest');
const cookieParser = require('cookie-parser');

// Dedicated test keys only; this suite never loads .env or connects to MongoDB.
Object.assign(process.env, {
  JWT_ACCESS_TOKEN_SECRET_KEY: 'test-only-access-secret',
  JWT_REFRESH_TOKEN_SECRET_KEY: 'test-only-refresh-secret',
  JWT_CREATEPROFILE_TOKEN_SECRET_KEY: 'test-only-profile-secret',
  JWT_ACCESS_TOKEN_EXPIRES_IN: '60',
  JWT_REFRESH_TOKEN_EXPIRES_IN: '3600',
});

const { AuthenticationModule } = require('../src/modules/authentication/authentication.module');
const { AuthenticationService } = require('../src/modules/authentication/authentication.service');
const { UserService } = require('../src/modules/user/user.service');
const { ProfileService } = require('../src/modules/profile/profile.service');
const { TrainingController } = require('../src/modules/training/training.controller');
const { TrainingService } = require('../src/modules/training/training.service');
const { DeviceController } = require('../src/modules/device/device.controller');
const { DeviceService } = require('../src/modules/device/device.service');
const { TrainingLevelController } = require('../src/modules/training-level/training-level.controller');
const { TrainingLevelService } = require('../src/modules/training-level/training-level.service');
const { ErrorLogController } = require('../src/modules/error-log/error-log.controller');
const { ErrorLogService } = require('../src/modules/error-log/error-log.service');
const { AppController } = require('../src/app.controller');
const { AppService } = require('../src/app.service');
const { ProfileNotFoundException } = require('../src/modules/profile/exceptions/profile-not-found.exception');
const { UserNotFoundException } = require('../src/modules/user/exceptions/user-not-found.exception');
const { GlobalExceptionFilter } = require('../src/customs/filters/global-exception.filter');
const { AuthMode, AUTH_MODE_KEY } = require('../src/customs/decorators/auth-mode.decorator');
const { Public } = require('../src/customs/decorators/public.decorator');
const { Context } = require('../src/customs/decorators/context.decorator');
const { JwtAuthGuard } = require('../src/customs/validators/jwt-auth.guard');

// Exercise class defaults and method overrides without adding production endpoints.
class PolicyController {
  session() { return { ok: true }; }
  public() { return { ok: true }; }
  access(context) { return context; }
  unknown() { return { ok: true }; }
}
Controller('policy')(PolicyController);
AuthMode('session')(PolicyController);
for (const name of ['session', 'public', 'access', 'unknown']) {
  Get(name)(PolicyController.prototype, name, Object.getOwnPropertyDescriptor(PolicyController.prototype, name));
}
Public()(PolicyController.prototype, 'public', Object.getOwnPropertyDescriptor(PolicyController.prototype, 'public'));
AuthMode('access')(PolicyController.prototype, 'access', Object.getOwnPropertyDescriptor(PolicyController.prototype, 'access'));
Context()(PolicyController.prototype, 'access', 0);
Reflect.defineMetadata(AUTH_MODE_KEY, 'unsupported', PolicyController.prototype.unknown);

class PublicController {
  open() { return { ok: true }; }
  protected() { return { ok: true }; }
}
Controller('public-policy')(PublicController);
Public()(PublicController);
for (const name of ['open', 'protected']) {
  Get(name)(PublicController.prototype, name, Object.getOwnPropertyDescriptor(PublicController.prototype, name));
}
AuthMode('access')(PublicController.prototype, 'protected', Object.getOwnPropertyDescriptor(PublicController.prototype, 'protected'));

test('global application authentication', async t => {
  const user = { _id: new Types.ObjectId(), email: 'player@example.com', userRole: 'USER', userType: 'PLAYER',
    isActive: true, isEmailVerified: true, password: await require('bcryptjs').hash('TestPassword1', 4) };
  let profile = { _id: new Types.ObjectId(), user: user._id, nickname: 'player_one', isActive: true };
  let createdProfile;
  const profiles = {
    async findOneByUserId(id) {
      assert.equal(id.toString(), user._id.toString());
      if (!profile) throw new ProfileNotFoundException();
      return profile;
    },
    async createProfile(dto) {
      createdProfile = dto;
      profile = { ...dto, _id: new Types.ObjectId() };
      return profile;
    },
    async findAll() { return { profiles: [profile] }; },
    async removeByUserId(id) { assert.equal(id, user._id.toString()); return profile; },
  };
  const users = {
    async findOne(id) { assert.equal(id.toLowerCase(), user._id.toString()); return user; },
    async update(id) { assert.equal(id, user._id.toString()); return user; },
    async remove(id) { assert.equal(id, user._id.toString()); return user; },
    async findOneByEmail(email) { if (email !== user.email) throw new UserNotFoundException(); return user; },
    async create(dto) { return { ...dto, _id: new Types.ObjectId() }; },
  };
  const training = {
    async findAll(query, context) {
      assert.deepEqual(context, {
        userId: user._id.toString(),
        profileId: profile._id.toString(),
        userRole: user.userRole,
        userType: user.userType,
      });
      return { trainings: [], pagination: query, total: 0, totalPages: 0 };
    },
    async findAvailableTrainingLevelsByTrainingType() { return []; },
    async findOne(id) { return { _id: id }; },
    async create(dto) { return dto; },
  };
  const module = await Test.createTestingModule({
    imports: [AuthenticationModule],
    controllers: [TrainingController, DeviceController, TrainingLevelController, ErrorLogController,
      AppController, PolicyController, PublicController],
    providers: [
      { provide: TrainingService, useValue: training },
      { provide: DeviceService, useValue: { findAll: async () => ({ devices: [] }) } },
      { provide: TrainingLevelService, useValue: { findAll: async () => ({ trainingLevels: [] }) } },
      { provide: ErrorLogService, useValue: {} },
      AppService,
    ],
  })
    .overrideProvider(UserService).useValue(users)
    .overrideProvider(ProfileService).useValue(profiles)
    .overrideProvider(getModelToken('User')).useValue({})
    .overrideProvider(getModelToken('Profile')).useValue({})
    .compile();
  const app = module.createNestApplication();
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.useGlobalFilters(new GlobalExceptionFilter({ createFromException: async () => {} }));
  await app.init();
  const server = app.getHttpServer();
  const auth = module.get(AuthenticationService);
  const jwt = new JwtService();
  const payload = { sub: user._id.toString(), profileId: profile._id.toString(), userRole: user.userRole, userType: user.userType };
  const access = auth.generateAccessToken(payload);
  const refresh = auth.generateRefreshToken(payload);
  const sign = (secret, data, expiresIn = 60) => jwt.sign(data, {
    secret, expiresIn, issuer: 'dsl-saas', audience: 'dsl-ionic-app-user',
  });
  const onboarding = sign(process.env.JWT_CREATEPROFILE_TOKEN_SECRET_KEY, { sub: payload.sub, purpose: 'complete-profile' });
  try {
    await t.test('every unmarked controller and write endpoint is protected by default', async () => {
      for (const url of ['/', '/training', '/training/available-traininglevels', '/training/example',
        '/device', '/training-level', '/profile', '/users', '/error-log', '/authentication']) {
        const result = await request(server).get(url).expect(401);
        assert.equal(result.body.code, 'NO_TOKEN', url);
      }
      for (const method of ['post', 'put', 'delete']) {
        await request(server)[method](method === 'post' ? '/training' : '/training/example').send({}).expect(401);
      }
    });

    await t.test('valid access executes once and supplies the Context decorator with the correct claims', async () => {
      const accessGuard = module.get(JwtAuthGuard);
      const original = accessGuard.canActivate.bind(accessGuard);
      let count = 0;
      accessGuard.canActivate = context => { count++; return original(context); };
      try {
        const result = await request(server).get('/training?page=1&limit=10&profile=another-user')
          .set('Authorization', `Bearer ${access}`).expect(200);
        assert.equal(count, 1);
        assert.equal(result.body.pagination.profile, undefined);
      } finally { accessGuard.canActivate = original; }
      const claims = await request(server).get('/policy/access').set('Authorization', `Bearer ${access}`).expect(200);
      assert.deepEqual(claims.body, { userId: payload.sub, profileId: payload.profileId, userRole: 'USER', userType: 'PLAYER' });
      for (const url of ['/device', '/training-level?trainingType=REFLEX', '/profile', '/']) {
        await request(server).get(url).set('Authorization', `Bearer ${access}`).expect(200);
      }
    });

    await t.test('User record routes validate MongoDB IDs and require the authenticated owner', async () => {
      const bearer = `Bearer ${access}`;
      const ownId = payload.sub;
      const otherId = new Types.ObjectId().toString();
      for (const method of ['get', 'put', 'delete']) {
        const own = request(server)[method](`/users/${method === 'get' ? ownId.toUpperCase() : ownId}`)
          .set('Authorization', bearer);
        if (method === 'put') own.send({ _id: ownId });
        await own.expect(200);

        const foreign = request(server)[method](`/users/${otherId}`).set('Authorization', bearer);
        if (method === 'put') foreign.send({ _id: otherId });
        const denied = await foreign.expect(403);
        assert.equal(denied.body.code, 'USER_OWNERSHIP_REQUIRED');

        const invalid = await request(server)[method]('/users/not-an-object-id')
          .set('Authorization', bearer).expect(400);
        assert.equal(invalid.body.code, 'VALIDATION_ERROR');
        assert.deepEqual(invalid.body.errors, ['id must be a valid MongoDB ObjectId']);
      }
    });

    await t.test('invalid, expired, refresh and onboarding bearer tokens cannot access normal endpoints', async () => {
      const invalid = await request(server).get('/training').set('Authorization', 'Bearer invalid').expect(401);
      assert.equal(invalid.body.code, 'INVALID_ACCESS_TOKEN');
      const expired = sign(process.env.JWT_ACCESS_TOKEN_SECRET_KEY, payload, -1);
      const result = await request(server).get('/training').set('Authorization', `Bearer ${expired}`).expect(401);
      assert.equal(result.body.code, 'ACCESS_TOKEN_EXPIRED');
      for (const token of [refresh, onboarding]) {
        await request(server).get('/training').set('Authorization', `Bearer ${token}`).expect(401);
      }
    });

    await t.test('login and signup stay public and logout clears cookies even with expired credentials', async () => {
      const login = await request(server).post('/authentication/login').send({ email: user.email, password: 'TestPassword1' }).expect(201);
      assert.ok(login.body.accessToken);
      assert.equal(login.body.refreshToken, undefined);
      assert.ok(login.headers['set-cookie'].some(value => value.includes('HttpOnly')));
      const signup = { name: 'Test', surname: 'Player', email: 'new@example.com', birthDate: '2000-01-01',
        password: 'TestPassword1', passwordValidation: 'TestPassword1', userRole: 'USER', userType: 'PLAYER',
        termsAndConditions: { termsAndConditions: true, dataProcessing: true, emailSubscription: false } };
      await request(server).post('/authentication/signup').send(signup).expect(201);
      const logout = await request(server).post('/authentication/logout').set('Authorization', 'Bearer invalid').expect(201);
      assert.ok(logout.headers['set-cookie'].some(value => value.startsWith('refreshToken=;')));
    });

    await t.test('session accepts either access or completion tokens and rejects missing credentials', async () => {
      await request(server).get('/authentication/session').expect(401);
      for (const token of [access, onboarding]) {
        const result = await request(server).get('/authentication/session').set('Authorization', `Bearer ${token}`).expect(200);
        assert.equal(result.body.user._id, payload.sub);
      }
    });

    await t.test('completion accepts only the dedicated token and binds profile identity to its subject', async () => {
      await request(server).post('/authentication/complete-profile').send({ nickname: 'new_player' }).expect(401);
      await request(server).post('/authentication/complete-profile').set('Authorization', `Bearer ${access}`)
        .send({ nickname: 'new_player' }).expect(401);
      const expired = sign(process.env.JWT_CREATEPROFILE_TOKEN_SECRET_KEY, { sub: payload.sub, purpose: 'complete-profile' }, -1);
      const failure = await request(server).post('/authentication/complete-profile').set('Authorization', `Bearer ${expired}`)
        .send({ nickname: 'new_player' }).expect(401);
      assert.equal(failure.body.code, 'TOKEN_EXPIRED');
      profile = null;
      const firstLogin = await request(server).post('/authentication/login').send({ email: user.email, password: 'TestPassword1' }).expect(201);
      assert.equal(firstLogin.body.profile, null);
      assert.equal(firstLogin.body.accessToken, undefined);
      const completed = await request(server).post('/authentication/complete-profile')
        .set('Authorization', `Bearer ${firstLogin.body.createProfileToken}`)
        .send({ nickname: 'new_player', user: new Types.ObjectId().toString() }).expect(201);
      assert.equal(createdProfile.user.toString(), payload.sub);
      assert.equal(completed.body.profile.user, payload.sub);
      assert.ok(completed.body.accessToken);
      assert.equal(completed.body.refreshToken, undefined);
    });

    await t.test('refresh uses the cookie independently of the bearer token and preserves failure codes', async () => {
      const missing = await request(server).post('/authentication/refresh-token').set('Authorization', `Bearer ${refresh}`).expect(401);
      assert.equal(missing.body.code, 'REFRESH_TOKEN_MISSING');
      const invalid = await request(server).post('/authentication/refresh-token').set('Cookie', 'refreshToken=invalid').expect(401);
      assert.equal(invalid.body.code, 'INVALID_REFRESH_TOKEN');
      const expired = sign(process.env.JWT_REFRESH_TOKEN_SECRET_KEY, payload, -1);
      const failure = await request(server).post('/authentication/refresh-token').set('Cookie', `refreshToken=${expired}`).expect(401);
      assert.equal(failure.body.code, 'REFRESH_TOKEN_EXPIRED');
      const result = await request(server).post('/authentication/refresh-token').set('Cookie', `refreshToken=${refresh}`)
        .set('Authorization', 'Bearer expired-or-invalid-access').expect(201);
      assert.ok(result.body.accessToken);
      assert.equal(result.body.refreshToken, undefined);
      assert.ok(result.headers['set-cookie'].some(value => value.includes('HttpOnly')));
      for (const token of [access, onboarding]) {
        await request(server).post('/authentication/refresh-token').set('Cookie', `refreshToken=${token}`).expect(401);
      }
    });

    await t.test('method metadata overrides controller mode, including a public controller', async () => {
      await request(server).get('/policy/session').set('Authorization', `Bearer ${onboarding}`).expect(200);
      await request(server).get('/policy/public').set('Authorization', 'Bearer invalid').expect(200);
      await request(server).get('/policy/access').set('Authorization', `Bearer ${onboarding}`).expect(401);
      await request(server).get('/public-policy/open').expect(200);
      await request(server).get('/public-policy/protected').expect(401);
      await request(server).get('/public-policy/protected').set('Authorization', `Bearer ${access}`).expect(200);
    });

    await t.test('unknown metadata fails closed', async () => {
      await request(server).get('/policy/unknown').set('Authorization', `Bearer ${access}`).expect(401);
    });
  } finally { await app.close(); }
});
