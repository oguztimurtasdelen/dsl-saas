import { AppException } from "src/customs/exceptions/app.exception";
import { AuthenticationErrors } from "../constants/authentication-error";
import { HttpStatus } from "@nestjs/common";

export class AuthenticationInvalidCredentialsException extends AppException {
    constructor() {
        super(
            AuthenticationErrors.INVALID_CREDENTIALS.code,
            AuthenticationErrors.INVALID_CREDENTIALS.message,
            HttpStatus.UNAUTHORIZED
        )
    }
}