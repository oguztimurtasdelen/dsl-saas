import { Types } from "mongoose";
import { Profile } from "src/modules/profile/profile.schema";
import { UserRoleEnum } from "src/modules/user/enums/userrole.enum";
import { UserTypeEnum } from "src/modules/user/enums/usertype.enum";
import { User } from "src/modules/user/user.schema";
export class LoginReturnDto {
  success: boolean;
  message: string;
  createProfileToken?: string;
  accessToken?: string; // Optional, if you want to return a JWT token or similar
  refreshToken?: string; // Optional, if you want to return a refresh token
  user?: LoginReturnUserDto;
  profile?: LoginReturnProfileDto | null;
}

export class LoginReturnUserDto {
  _id: string;
  userRole: UserRoleEnum;
  userType: UserTypeEnum;
}

export class LoginReturnProfileDto {
  _id: string;
  user: string;
  nickname: string;
  avatar: string;
  isActive: boolean;
}