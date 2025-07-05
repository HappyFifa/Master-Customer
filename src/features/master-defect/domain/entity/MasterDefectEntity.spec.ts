import { MasterDefectEntity } from './MasterDefectEntity';

describe('MasterDefectEntity', () => {
  describe('constructor', () => {
    it('should create a new MasterDefectEntity with all required properties', () => {
      const areaId = 1;
      const dfctId = 100;
      const idfctNo = 5;
      const idfct = 'Test Defect Description';
      const rowguid = 'test-guid-123';

      const entity = new MasterDefectEntity(areaId, dfctId, idfctNo, idfct, rowguid);

      expect(entity.areaId).toBe(areaId);
      expect(entity.dfctId).toBe(dfctId);
      expect(entity.idfctNo).toBe(idfctNo);
      expect(entity.idfct).toBe(idfct);
      expect(entity.rowguid).toBe(rowguid);
    });

    it('should create a new MasterDefectEntity with required properties only', () => {
      const areaId = 1;
      const dfctId = 100;
      const idfctNo = 5;

      const entity = new MasterDefectEntity(areaId, dfctId, idfctNo);

      expect(entity.areaId).toBe(areaId);
      expect(entity.dfctId).toBe(dfctId);
      expect(entity.idfctNo).toBe(idfctNo);
      expect(entity.idfct).toBeUndefined();
      expect(entity.rowguid).toBeUndefined();
    });

    it('should create a new MasterDefectEntity with only idfct provided', () => {
      const areaId = 1;
      const dfctId = 100;
      const idfctNo = 5;
      const idfct = 'Test Defect Description';

      const entity = new MasterDefectEntity(areaId, dfctId, idfctNo, idfct);

      expect(entity.areaId).toBe(areaId);
      expect(entity.dfctId).toBe(dfctId);
      expect(entity.idfctNo).toBe(idfctNo);
      expect(entity.idfct).toBe(idfct);
      expect(entity.rowguid).toBeUndefined();
    });

    it('should create a new MasterDefectEntity with only rowguid provided', () => {
      const areaId = 1;
      const dfctId = 100;
      const idfctNo = 5;
      const rowguid = 'test-guid-123';

      const entity = new MasterDefectEntity(areaId, dfctId, idfctNo, undefined, rowguid);

      expect(entity.areaId).toBe(areaId);
      expect(entity.dfctId).toBe(dfctId);
      expect(entity.idfctNo).toBe(idfctNo);
      expect(entity.idfct).toBeUndefined();
      expect(entity.rowguid).toBe(rowguid);
    });

    it('should handle zero values for numeric properties', () => {
      const areaId = 0;
      const dfctId = 0;
      const idfctNo = 0;

      const entity = new MasterDefectEntity(areaId, dfctId, idfctNo);

      expect(entity.areaId).toBe(0);
      expect(entity.dfctId).toBe(0);
      expect(entity.idfctNo).toBe(0);
    });

    it('should handle negative values for numeric properties', () => {
      const areaId = -1;
      const dfctId = -100;
      const idfctNo = -5;

      const entity = new MasterDefectEntity(areaId, dfctId, idfctNo);

      expect(entity.areaId).toBe(-1);
      expect(entity.dfctId).toBe(-100);
      expect(entity.idfctNo).toBe(-5);
    });

    it('should handle empty string for idfct', () => {
      const areaId = 1;
      const dfctId = 100;
      const idfctNo = 5;
      const idfct = '';

      const entity = new MasterDefectEntity(areaId, dfctId, idfctNo, idfct);

      expect(entity.areaId).toBe(areaId);
      expect(entity.dfctId).toBe(dfctId);
      expect(entity.idfctNo).toBe(idfctNo);
      expect(entity.idfct).toBe('');
    });

    it('should handle empty string for rowguid', () => {
      const areaId = 1;
      const dfctId = 100;
      const idfctNo = 5;
      const rowguid = '';

      const entity = new MasterDefectEntity(areaId, dfctId, idfctNo, undefined, rowguid);

      expect(entity.areaId).toBe(areaId);
      expect(entity.dfctId).toBe(dfctId);
      expect(entity.idfctNo).toBe(idfctNo);
      expect(entity.rowguid).toBe('');
    });

    it('should handle very long strings for idfct', () => {
      const areaId = 1;
      const dfctId = 100;
      const idfctNo = 5;
      const idfct = 'A'.repeat(1000); // Very long string

      const entity = new MasterDefectEntity(areaId, dfctId, idfctNo, idfct);

      expect(entity.areaId).toBe(areaId);
      expect(entity.dfctId).toBe(dfctId);
      expect(entity.idfctNo).toBe(idfctNo);
      expect(entity.idfct).toBe(idfct);
      expect(entity.idfct).toHaveLength(1000);
    });

    it('should handle special characters in string properties', () => {
      const areaId = 1;
      const dfctId = 100;
      const idfctNo = 5;
      const idfct = 'Test with special chars: !@#$%^&*()_+-=[]{}|;:,.<>?';
      const rowguid = 'guid-with-special-chars-!@#$%^&*()';

      const entity = new MasterDefectEntity(areaId, dfctId, idfctNo, idfct, rowguid);

      expect(entity.areaId).toBe(areaId);
      expect(entity.dfctId).toBe(dfctId);
      expect(entity.idfctNo).toBe(idfctNo);
      expect(entity.idfct).toBe(idfct);
      expect(entity.rowguid).toBe(rowguid);
    });
  });

  describe('properties', () => {
    it('should have all properties as readonly', () => {
      const entity = new MasterDefectEntity(1, 100, 5, 'Test', 'guid-123');

      // These should all be readonly - TypeScript will catch this at compile time
      // but we can verify the properties exist and have the expected values
      expect(entity.areaId).toBe(1);
      expect(entity.dfctId).toBe(100);
      expect(entity.idfctNo).toBe(5);
      expect(entity.idfct).toBe('Test');
      expect(entity.rowguid).toBe('guid-123');
    });

    it('should expose all properties as public', () => {
      const entity = new MasterDefectEntity(1, 100, 5, 'Test', 'guid-123');

      // Verify all properties are accessible (public)
      expect(entity).toHaveProperty('areaId');
      expect(entity).toHaveProperty('dfctId');
      expect(entity).toHaveProperty('idfctNo');
      expect(entity).toHaveProperty('idfct');
      expect(entity).toHaveProperty('rowguid');
    });
  });

  describe('object comparison', () => {
    it('should create different instances with same values', () => {
      const entity1 = new MasterDefectEntity(1, 100, 5, 'Test', 'guid-123');
      const entity2 = new MasterDefectEntity(1, 100, 5, 'Test', 'guid-123');

      // Objects should not be the same instance
      expect(entity1).not.toBe(entity2);
      
      // But should have the same property values
      expect(entity1.areaId).toBe(entity2.areaId);
      expect(entity1.dfctId).toBe(entity2.dfctId);
      expect(entity1.idfctNo).toBe(entity2.idfctNo);
      expect(entity1.idfct).toBe(entity2.idfct);
      expect(entity1.rowguid).toBe(entity2.rowguid);
    });

    it('should be able to compare entities by their properties', () => {
      const entity1 = new MasterDefectEntity(1, 100, 5, 'Test', 'guid-123');
      const entity2 = new MasterDefectEntity(1, 100, 5, 'Test', 'guid-123');
      const entity3 = new MasterDefectEntity(2, 100, 5, 'Test', 'guid-123');

      // Helper function to compare entities
      const entitiesEqual = (e1: MasterDefectEntity, e2: MasterDefectEntity) => {
        return e1.areaId === e2.areaId &&
               e1.dfctId === e2.dfctId &&
               e1.idfctNo === e2.idfctNo &&
               e1.idfct === e2.idfct &&
               e1.rowguid === e2.rowguid;
      };

      expect(entitiesEqual(entity1, entity2)).toBe(true);
      expect(entitiesEqual(entity1, entity3)).toBe(false);
    });
  });

  describe('type checking', () => {
    it('should maintain correct types for all properties', () => {
      const entity = new MasterDefectEntity(1, 100, 5, 'Test', 'guid-123');

      expect(typeof entity.areaId).toBe('number');
      expect(typeof entity.dfctId).toBe('number');
      expect(typeof entity.idfctNo).toBe('number');
      expect(typeof entity.idfct).toBe('string');
      expect(typeof entity.rowguid).toBe('string');
    });

    it('should handle undefined optional properties correctly', () => {
      const entity = new MasterDefectEntity(1, 100, 5);

      expect(typeof entity.areaId).toBe('number');
      expect(typeof entity.dfctId).toBe('number');
      expect(typeof entity.idfctNo).toBe('number');
      expect(typeof entity.idfct).toBe('undefined');
      expect(typeof entity.rowguid).toBe('undefined');
    });
  });
});
