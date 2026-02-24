import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    // console.log('JwtAuthGuard: canActivate called');
    // console.log('JwtAuthGuard: Request headers:', request.headers.authorization);
    try {
      const result = (await super.canActivate(context)) as boolean;
      // console.log('JwtAuthGuard: super.canActivate result:', result);
      // if (result) {
      //   console.log('JwtAuthGuard: User object after canActivate:', request.user);
      // } else {
      //   console.log('JwtAuthGuard: super.canActivate returned false');
      // }
      return result;
    } catch (err) {
      console.error('JwtAuthGuard: Error in canActivate:', err);
      throw err;
    }
  }
}
