import { ExecutionContext } from '@nestjs/common';
import { ROUTE_ARGS_METADATA } from '@nestjs/common/constants';
import { GetCurrentUser } from './get-current-user.decorator';

function getDecoratorFactory(
  decorator: (...args: any[]) => ParameterDecorator,
): Function {
  class TestController {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    test(@decorator() _value: unknown): void {}
  }
  const meta = Reflect.getMetadata(
    ROUTE_ARGS_METADATA,
    TestController,
    'test',
  ) as Record<string, { factory: Function }>;
  return Object.values(meta)[0].factory;
}

const mockUser = {
  sub: 'user-uuid-1',
  email: 'test@example.com',
  role: 'USER',
  refreshToken: 'some-refresh-token',
};

const makeContext = (user = mockUser) =>
  ({
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  }) as unknown as ExecutionContext;

describe('GetCurrentUser decorator', () => {
  let factory: Function;

  beforeEach(() => {
    factory = getDecoratorFactory(GetCurrentUser);
  });

  it('should return the full user object when no key is provided', () => {
    const result = factory(undefined, makeContext());
    expect(result).toEqual(mockUser);
  });

  it('should return the sub field when key is "sub"', () => {
    const result = factory('sub', makeContext());
    expect(result).toBe('user-uuid-1');
  });

  it('should return the email field when key is "email"', () => {
    const result = factory('email', makeContext());
    expect(result).toBe('test@example.com');
  });

  it('should return the refreshToken field when key is "refreshToken"', () => {
    const result = factory('refreshToken', makeContext());
    expect(result).toBe('some-refresh-token');
  });

  it('should return undefined for a key that does not exist on user', () => {
    const result = factory('nonExistentKey', makeContext());
    expect(result).toBeUndefined();
  });
});
