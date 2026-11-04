import { AuthMode } from '../../customs/decorators/auth-mode.decorator';
import { Public } from '../../customs/decorators/public.decorator';
import { IAccessTokenPayload } from '../../customs/interfaces/accessTokenPayload.interface';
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

  @Public()
  @Post('signup')
  async signup(@Body() signUpDto: SignUpDto) {
    const signedUpUser: User = await this.authenticationService.signUpUser(signUpDto);

    return <SignUpReturnDto>{
      success: true,
      message: 'User signed up successfully! Please verify the email.'
    };

  }

  @Public()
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
  @AuthMode('session')
  async session(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.sendSession(await this.authenticationService.getSession((req.user as IAccessTokenPayload).sub), res);
  }

  @Post('complete-profile')
  @AuthMode('complete-profile')
  async completeProfile(@Req() req: Request, @Body() dto: CompleteProfileDto,
    @Res({ passthrough: true }) res: Response) {
    return this.sendSession(await this.authenticationService.completeProfile((req.user as IAccessTokenPayload).sub, dto), res);
  }

  @AuthMode('refresh')
  @Post('refresh-token')
  async refresh(
    @Res({ passthrough: true }) res: Response,
    @Req() req: Request
  ) {
    return this.sendSession(
      await this.authenticationService.getSession((req.user as IAccessTokenPayload).sub), res,
    );
  }

  @Public()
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
