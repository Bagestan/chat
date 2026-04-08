import { ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { JwtRefreshStrategy } from './jwt-refresh.strategy';

const makeRequest = (authHeader: string | undefined) =>
  ({ get: jest.fn().mockReturnValue(authHeader) }) as unknown as Request;

describe('JwtRefreshStrategy', () => {
  let strategy: JwtRefreshStrategy;

  beforeEach(() => {
    const config = {
      get: jest.fn().mockReturnValue('test-refresh-secret'),
    } as unknown as ConfigService;
    strategy = new JwtRefreshStrategy(config);
  });

  it('should be defined', () => {
    expect(strategy).toBeDefined();
  });

  describe('validate', () => {
    it('should return user data with the raw refresh token extracted from the header', () => {
      const req = makeRequest('Bearer some-refresh-token');
      const payload = { sub: 'user-uuid-1', email: 'test@example.com' };

      const result = strategy.validate(req, payload);

      expect(result).toEqual({
        sub: 'user-uuid-1',
        email: 'test@example.com',
        refreshToken: 'some-refresh-token',
      });
    });

    it('should throw ForbiddenException when Authorization header is missing', () => {
      const req = makeRequest(undefined);
      const payload = { sub: 'user-uuid-1', email: 'test@example.com' };

      expect(() => strategy.validate(req, payload)).toThrow(ForbiddenException);
    });

    it('should trim the Bearer prefix from the token', () => {
      const req = makeRequest('Bearer   my-token  ');
      const payload = { sub: 'user-uuid-1', email: 'test@example.com' };

      const result = strategy.validate(req, payload);

      expect(result.refreshToken).toBe('my-token');
    });
  });
});
