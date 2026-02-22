export interface CSVRow {
  Index: string;
  'Region Code': string;
  Comment: string;
  X: string;
  Y: string;
  Faded: string;
  [key: string]: string; // For flexibility
}

export interface DuplicateGroup {
  key: string;
  rows: {
    originalIndex: number;
    data: CSVRow;
  }[];
}
