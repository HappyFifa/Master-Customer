import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { MasterDefectEntity as Entity} from './MasterDefectEntity';

describe('MasterDefectEntity', () => {
  it('should validate entity with valid data', async () => {
    const entity = plainToInstance(Entity, {
      areaId: 1,
      dfctId: 1,
      idfctNo: 123,
      idfct: 'DFCT-001',
      rowguid: '123e4567-e89b-12d3-a456-426614174000',
    });

    const errors = await validate(entity);
    expect(errors.length).toBe(0);
  });

  it('should fail validation with missing required fields', async () => {
    const entity = plainToInstance(Entity, {
      areaId: 1,
      dfctId: 1,
      rowguid: '123e4567-e89b-12d3-a456-426614174000',
    });

    const errors = await validate(entity);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('idfct');
  });

  it('should fail validation with idfct exceeding max length', async () => {
    const entity = plainToInstance(Entity, {
      areaId: 1,
      dfctId: 1,
      idfctNo: 123,
      idfct: 'A'.repeat(23), // Exceeds max length of 22
      rowguid: '123e4567-e89b-12d3-a456-426614174000',
    });

    const errors = await validate(entity);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('idfct');
  });  
});

