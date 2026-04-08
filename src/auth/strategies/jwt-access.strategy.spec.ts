import { ConfigService } from '@nestjs/config';
import { JwtAccessStrategy } from './jwt-access.strategy';

describe('JwtAccessStrategy', () => {
  let strategy: JwtAccessStrategy;

  beforeEach(() => {
    const config = {
      get: jest.fn().mockReturnValue('test-access-secret'),
    } as unknown as ConfigService;
    strategy = new JwtAccessStrategy(config);
  });

  it('should be defined', () => {
    expect(strategy).toBeDefined();
  });

  describe('validate', () => {
    it('should return the user object from the JWT payload', () => {
      const payload = {
        sub: 'user-uuid-1',
        email: 'test@example.com',
        role: 'USER',
      };

      const result = strategy.validate(payload);

      expect(result).toEqual({
        sub: 'user-uuid-1',
        email: 'test@example.com',
        role: 'USER',
      });
    });

    it('should include the role in the returned user object', () => {
      const payload = {
        sub: 'admin-uuid',
        email: 'admin@example.com',
        role: 'ADMIN',
      };

      const result = strategy.validate(payload);

      expect(result.role).toBe('ADMIN');
    });
  });
});
