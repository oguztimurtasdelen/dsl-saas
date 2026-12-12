# Endpoint authentication

`AuthenticationModule` registers `ApplicationAuthGuard` using `APP_GUARD`.
The guard applies to every Nest controller, including controllers in other modules.
Unmarked endpoints require a valid access token containing `sub` and `profileId`.
Do not add `@UseGuards(JwtAuthGuard)` to these endpoints: global authentication
already runs and populates `request.user`.

## Modes

| Metadata | Authentication |
| --- | --- |
| None, or `@AuthMode('access')` | Access token in the Authorization bearer header |
| `@Public()` | No token required |
| `@AuthMode('complete-profile')` | Dedicated profile completion bearer token |
| `@AuthMode('session')` | Access or profile completion bearer token |
| `@AuthMode('refresh')` | Verified `refreshToken` cookie; bearer header is not used |

Import the decorators from `src/customs/decorators/auth-mode.decorator.ts`
and `src/customs/decorators/public.decorator.ts`.

The global guard reads method metadata first, then controller metadata. If neither
exists it selects access authentication. An unsupported mode is rejected.
`@Public()` and `@AuthMode()` use the same metadata key; specify one mode per target.

```ts
@Controller('example')
export class ExampleController {
  @Get()
  list(@Context() context: RequestContext) {
    return this.service.findAll(context.profileId);
  }

  @Public()
  @Get('catalog')
  catalog() {
    return this.service.getPublicCatalog();
  }
}
```

A controller default can be overridden by a method:

```ts
@AuthMode('session')
@Controller('account')
export class AccountController {
  // All unmarked methods accept either access or completion tokens.

  @AuthMode('access')
  @Get('profile-only')
  profileOnly() { /* Requires the normal access token. */ }
}
```

Import `Context` and `RequestContext` from `src/customs/decorators/context.decorator.ts`.
The context exposes `profileId`, `userId` (JWT `sub`), `userRole`, and `userType`
from the validated access token. Use it on access-mode endpoints, which require a
profile ID. Session and completion modes may identify a user without a profile.
Authentication does not enforce roles or resource ownership. Continue passing the
authenticated profile ID into queries that must be restricted to that profile.

## Existing endpoint policies

- `POST /authentication/signup`, `/login`, and `/logout` are public. Logout can
  clear a stale refresh cookie even when tokens have expired.
- `POST /authentication/complete-profile` requires the dedicated completion token.
- `GET /authentication/session` accepts an access or completion token.
- `POST /authentication/refresh-token` requires the refresh cookie.
  `JwtRefreshGuard` verifies it and populates `request.user`; the controller loads
  the current session and issues updated tokens without verifying the cookie twice.
- All other controller endpoints require access tokens, including `/`, training,
  training-level, device, profile, users, error-log, and the remaining authentication
  endpoints.

Token error codes remain unchanged so existing Ionic refresh handling continues
to work. Refresh tokens remain HttpOnly cookies and are excluded from responses.

## Verification

```powershell
npx tsc --noEmit --incremental false
npm run build
node -r ts-node/register -r tsconfig-paths/register --test scripts/application-auth.test.cjs
```

The HTTP tests import the production authentication module and its global guard
registration. Database services and model providers are replaced with test values;
the suite does not load `.env`, connect to MongoDB, or change application data.
It covers controller defaults, method overrides, public routes, invalid/expired
tokens, profile completion, session restoration, refresh cookies, decorator claims,
and denial of unsupported modes.
