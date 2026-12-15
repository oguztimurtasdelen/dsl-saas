import { AuthenticationRefreshTokenExpiredException } from 'src/modules/authentication/exceptions/authentication-refresh-token-expired.exception';
import { AuthenticationInvalidRefreshTokenException } from 'src/modules/authentication/exceptions/authentication-invalid-refresh-token.exception';
import { AuthenticationSessionUserNotFoundException } from 'src/modules/authentication/exceptions/authentication-session-user-not-found.exception';
import { AuthenticationUserInactiveException } from 'src/modules/authentication/exceptions/authentication-user-inactive.exception';
import { CreateProfileDto } from '../profile/dto/create-profile.dto';
import { createProfileTokenSecret } from '../../customs/validators/create-profile-token.config';
import { accessTokenSecret } from '../../customs/validators/access-token.config';
import { CompleteProfileDto } from './dto/complete-profile.dto';
import { UserNotFoundException } from '../user/exceptions/user-not-found.exception';
import { Injectable } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { User } from '../user/user.schema';
import { Types } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { LoginReturnUserDto, LoginReturnDto } from './dto/login-return.dto';
import { Profile } from '../profile/profile.schema';
import { SignUpDto } from './dto/signup.dto';
import { UserService } from '../user/user.service';
import { ProfileService } from '../profile/profile.service';
import { IAccessTokenPayload } from 'src/customs/interfaces/accessTokenPayload.interface';
import { ProfileNotFoundException } from '../profile/exceptions/profile-not-found.exception';
import { AuthenticationEmailTakenException } from './exceptions/authentication-email-taken.exception';
import { AuthenticationInvalidCredentialsException } from './exceptions/authentication-invalid-credentials.exception';
import { AuthenticationEmailNotVerifiedExpception } from './exceptions/authentication-email-not-verified.exception';



@Injectable()
export class AuthenticationService {
  private bcryptjs = require('bcryptjs');
  private readonly saltRounds = 10; // Cost Factor to iterate

  constructor(
    private readonly userService: UserService,
    private readonly profileService: ProfileService,
    private readonly jwtService: JwtService
  ) {}

  // This function takes a string and returns a hashed string
  async hashPass(openPass: string): Promise<string>{
    const salt = await this.bcryptjs.genSalt(this.saltRounds);
    return await this.bcryptjs.hash(openPass, salt);
  }

  // This function takes a plain password and a hashed password and returns a boolean
  async validatePass(plainPass: string, hashedPass: string): Promise<boolean>{
    return await this.bcryptjs.compare(plainPass, hashedPass);
  }

  generateAccessToken(payload: IAccessTokenPayload): string {
    return this.jwtService.sign(payload, {
      secret: accessTokenSecret(),
      expiresIn: parseInt(process.env.JWT_ACCESS_TOKEN_EXPIRES_IN, 10),
      issuer: 'dsl-saas', // Registered issuer claim
      audience: 'dsl-ionic-app-user', // Registered audience claim
      jwtid: crypto.randomUUID(), // Registered JWT ID claim
    });
  }

  generateRefreshToken(payload: IAccessTokenPayload): string {
    return this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_TOKEN_SECRET_KEY,
      expiresIn: parseInt(process.env.JWT_REFRESH_TOKEN_EXPIRES_IN, 10), // Convert to number
      issuer: 'dsl-saas',
      audience: 'dsl-ionic-app-user',
      jwtid: crypto.randomUUID()
    });
  }

  
  verifyRefreshToken(token: string) {
    try {
      return this.jwtService.verify(token, {
        secret: process.env.JWT_REFRESH_TOKEN_SECRET_KEY,
        issuer: 'dsl-saas', 
        audience: 'dsl-ionic-app-user',
      });
    } catch (error) {
      if (error?.name === 'TokenExpiredError') throw new AuthenticationRefreshTokenExpiredException();
      throw new AuthenticationInvalidRefreshTokenException();
    }
  }

  async refreshToken(token: string) {
    const { sub } = this.verifyRefreshToken(token) as IAccessTokenPayload;
    return this.getSession(sub);
  }

  async getSession(userId: string): Promise<LoginReturnDto> {
    let user: User;
    try {
      user = await this.userService.findOne(userId);
    } catch (error) {
      if (error instanceof UserNotFoundException) throw new AuthenticationSessionUserNotFoundException();
      throw error;
    }
    if (!user.isActive) throw new AuthenticationUserInactiveException();
    if (!user.isEmailVerified) throw new AuthenticationEmailNotVerifiedExpception();
    return this.buildSession(user);
  }

  private async buildSession(user: User): Promise<LoginReturnDto> {
    let profile: Profile | null = null;

    try {
      profile = await this.profileService.findOneByUserId(user._id);
    } catch (error) {
      if (!(error instanceof ProfileNotFoundException)) throw error;
    }
    const result: LoginReturnDto = {
      success: true,
      message: profile ? 'Signed in successfully' : 'Please complete your profile',
      user: { 
        _id: user._id.toString(), 
        userRole: user.userRole, 
        userType: user.userType 
      } as LoginReturnUserDto,
      profile: profile ? {
        _id: profile._id.toString(), 
        user: profile.user.toString(),
        nickname: profile.nickname, 
        avatar: profile.avatar, 
        isActive: profile.isActive,
      } : null,
    };

    if (!profile) {
      result.createProfileToken = this.jwtService.sign({ sub: user._id.toString(), purpose: 'complete-profile' }, {
        secret: createProfileTokenSecret(), 
        expiresIn: 900,
        issuer: 'dsl-saas', 
        audience: 'dsl-ionic-app-user', 
        jwtid: crypto.randomUUID(),
      });

      return result;
    }

    const payload: IAccessTokenPayload = {
      sub: user._id.toString(), userRole: user.userRole,
      userType: user.userType, profileId: profile._id.toString(),
    };
    result.accessToken = this.generateAccessToken(payload);
    result.refreshToken = this.generateRefreshToken(payload);
    return result;
  }

  async completeProfile(userId: string, dto: CompleteProfileDto): Promise<LoginReturnDto> {
    const session = await this.getSession(userId);
    // A retry after a successful creation returns the existing session.
    if (session.profile) return session;

    const createProfileDto: CreateProfileDto = <CreateProfileDto>{
      user: new Types.ObjectId(userId),
      nickname: dto.nickname,
      avatar: dto.avatar,
      isActive: true,
    };
    await this.profileService.createProfile(createProfileDto);
    return this.getSession(userId);
  }

  async signUpUser(signUpDto: SignUpDto): Promise<User> {
    let existingUser: User = null;
    // Check if user already exists
    try {
      existingUser = await this.userService.findOneByEmail(signUpDto.email);
    } catch (error) {
      if (error instanceof UserNotFoundException) {
        // Means e-mail not exist. 
        // So we can let the user sign up. 
        // Set existingUser to null to indicate that the user does not exist.
        existingUser = null;
      } else {
        throw error;
      }
    }
    
    // If user already exists, throw an exception
    if (existingUser) {
      throw new AuthenticationEmailTakenException();
    }
    
    // If user does not exist yet, create a new one
    // Hash the password before saving
    signUpDto.password = await this.hashPass(signUpDto.password);
    const _user: User = await this.userService.create(signUpDto);
    return _user;
  }

  async loginUser(loginDto: LoginDto) {
    let _user: User;
    try {
      _user = await this.userService.findOneByEmail(loginDto.email);
    } catch (error) {
      if (error instanceof UserNotFoundException) throw new AuthenticationInvalidCredentialsException();
      throw error;
    }
    const isPasswordValid = _user ? await this.validatePass(loginDto.password, _user.password) : false;

    // If user not found or password is invalid, throw an exception
    if (!_user || !isPasswordValid) throw new AuthenticationInvalidCredentialsException();
    // If user is found but not verified, throw an exception
    if (!_user.isEmailVerified) throw new AuthenticationEmailNotVerifiedExpception();
    // If user is found but not active, throw an exception
    if (!_user.isActive) throw new AuthenticationUserInactiveException();

    return this.buildSession(_user);
  }

  async findAll() {
    return `This action returns all authentication`;
  }

  findOne(id: number) {
    return `This action returns a #${id} authentication`;
  }

  remove(id: number) {
    return `This action removes a #${id} authentication`;
  }
}
