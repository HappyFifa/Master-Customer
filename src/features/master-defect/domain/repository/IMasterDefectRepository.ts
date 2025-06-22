// domain/repository/IMasterDefectRepository.ts
export abstract class IMasterDefectRepository {
  abstract paging(): Promise<any>;
}
