import { AuthenticationRefreshTokenMissingException } from 'src/modules/authentication/exceptions/authentication-refresh-token-missing.exception';
import { UseGuards } from '@nestjs/common';
import { JwtSessionGuard } from '../../customs/validators/jwt-session.guard';
import { JwtCreateProfileGuard } from '../../customs/validators/jwt-create-profile.guard';
import { CompleteProfileDto } from './dto/complete-profile.dto';
import { LoginReturnDto } from './dto/login-return.dto';
import { Controller, Get, Post, Body, Put, Param, Delete, Res, Req, UseInterceptors, ClassSerializerInterceptor } from '@nestjs/common';
import { AuthenticationService } from './authentication.service';
import { SignUpDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { CreateProfileDto } from '../profile/dto/create-profile.dto';
import { User } from '../user/user.schema';
import { ProfileService } from '../profile/profile.service';
import { Profile } from '../profile/profile.schema';
import { SignUpReturnDto } from './dto/signup-return.dto';
import { ProfileMapper } from '../profile/profile.mapper';
import { Response, Request, response } from 'express';

@Controller('authentication')
export class AuthenticationController {
  constructor(
    private readonly authenticationService: AuthenticationService,
    private readonly profileService: ProfileService,
  ) {}

  @Post('signup')
  async signup(@Body() signUpDto: SignUpDto) {
    const signedUpUser: User = await this.authenticationService.signUpUser(signUpDto);

    return <SignUpReturnDto>{
      success: true,
      message: 'User signed up successfully! Please verify the email.'
    };

  }

  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const logedInUser = await this.authenticationService.loginUser(loginDto);

    return this.sendSession(logedInUser, res);
  }

  private sendSession(session: LoginReturnDto, res: Response) {
    if (session.refreshToken) {
      res.cookie('refreshToken', session.refreshToken, {
        httpOnly: true, secure: true, sameSite: 'strict',
        path: '/authentication/refresh-token',
        maxAge: parseInt(process.env.JWT_REFRESH_TOKEN_EXPIRES_IN, 10) * 1000,
      });
    } else {
      res.clearCookie('refreshToken', { path: '/authentication/refresh-token' });
    }
    const { refreshToken, ...body } = session;
    return body;
  }

  @Get('session')
  @UseGuards(JwtSessionGuard)
  async session(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.sendSession(await this.authenticationService.getSession((req.user as any).sub), res);
  }

  @Post('complete-profile')
  @UseGuards(JwtCreateProfileGuard)
  async completeProfile(@Req() req: Request, @Body() dto: CompleteProfileDto,
    @Res({ passthrough: true }) res: Response) {
    return this.sendSession(await this.authenticationService.completeProfile((req.user as any).sub, dto), res);
  }

  @Post('refresh-token')
  async refresh(
    @Res({ passthrough: true }) res: Response,
    @Req() req: Request
  ) {
    const token = req.cookies?.refreshToken;
    if (!token) {
      throw new AuthenticationRefreshTokenMissingException();
    }
    return this.sendSession(await this.authenticationService.refreshToken(token), res);
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('refreshToken', {
      path: '/authentication/refresh-token'
    });

    return { success: true };
  }

  @Get()
  findAll() {
    return this.authenticationService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.authenticationService.findOne(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.authenticationService.remove(+id);
  }
}
