import { User } from '../../infrastructure/database/models/user.entity';

export abstract class IUserRepository {
  abstract findById(id: string): Promise<User | null>;
  abstract save(user: User): Promise<User>;
}

export const USER_REPOSITORY = 'USER_REPOSITORY';
