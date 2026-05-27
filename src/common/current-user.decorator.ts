import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';

export interface CurrentUserData {
  id: string;
  email?: string;
  name?: string;
  role?: string;
}

export const CurrentUser = createParamDecorator(
  // El parámetro data es parte de la firma de createParamDecorator de NestJS, pero aquí simplemente no se usa. No afecta el funcionamiento.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    const maybeSession = request.session as { user?: { id?: string } } | undefined;
    const userId = maybeSession?.user?.id;
    if (!userId) {
      throw new UnauthorizedException('No se encontró una sesión activa');
    }
    return userId;
  },
);