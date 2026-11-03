import { AppException } from "src/customs/exceptions/app.exception";
import { AuthenticationErrors } from "../constants/authentication-error";
import { HttpStatus } from "@nestjs/common";

export class AuthenticationEmailNotVerifiedExpception extends AppException {
    constructor() {
        super(
            AuthenticationErrors.EMAIL_NOT_VERIFIED.code,
            AuthenticationErrors.EMAIL_NOT_VERIFIED.message,
            HttpStatus.UNAUTHORIZED
        )
    }
}