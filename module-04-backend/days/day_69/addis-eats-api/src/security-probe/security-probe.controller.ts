import { Controller, Get, NotFoundException, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiKeyGuard } from '../common/guards/api-key.guard';

@ApiTags('Security verification')
@Controller('system/security')
export class SecurityProbeController {
  constructor(private readonly jwtService: JwtService) {}

  @Get('api-key-check')
  @UseGuards(ApiKeyGuard)
  @ApiOperation({ summary: 'Verify the configured API key for security testing' })
  apiKeyCheck() { return { authorized: true }; }

  @Get('expired-token')
  @ApiOperation({ summary: 'Issue an expired access token for development security tests only' })
  async expiredToken() {
    if (process.env.NODE_ENV === 'production') throw new NotFoundException();
    const token = await this.jwtService.signAsync({
      sub: 'expired-test-user', name: 'Expired Test', email: 'expired@example.test',
      role: 'CUSTOMER', tokenType: 'access',
    }, { expiresIn: -1 });
    return { token };
  }
}
