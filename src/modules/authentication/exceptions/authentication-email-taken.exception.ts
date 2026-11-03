import { AppException } from "src/customs/exceptions/app.exception";
import { AuthenticationErrors } from "../constants/authentication-error";
import { HttpStatus } from "@nestjs/common";

export class AuthenticationEmailTakenException extends AppException {
    constructor() {
        super(
            AuthenticationErrors.EMAIL_TAKEN.code,
            AuthenticationErrors.EMAIL_TAKEN.message,
            HttpStatus.CONFLICT
        )
    }
}