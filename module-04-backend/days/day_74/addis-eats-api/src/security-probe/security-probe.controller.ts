import { Controller, Get, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { appConfig } from '../config/configuration';

@ApiTags('Security verification')
@Controller('system/security')
export class SecurityProbeController {
  constructor(private readonly jwtService: JwtService) {}

  @Get('expired-token')
  @ApiOperation({ summary: 'Issue an expired access token for development security tests only' })
  async expiredToken() {
    if (appConfig.nodeEnv === 'production') throw new NotFoundException();
    const token = await this.jwtService.signAsync({
      sub: 'expired-test-user',
      name: 'Expired Test',
      email: 'expired@example.test',
      role: 'CUSTOMER',
      tokenType: 'access',
    }, { expiresIn: -1 });
    return { token };
  }
}
