import type { GoodReadsDataRow } from "../../pages/Import/goodreads";
import type { StorygraphDataRow } from "../../pages/Import/storygraph";
import type { DatabaseSnapshot } from "../sync";
export const isValidDatabaseSnapshot = (data: unknown): data is DatabaseSnapshot => {
  return (() => {
    const _io0 = (input: any): boolean =>
      Array.isArray(input.data) &&
      input.data.every((elem: any) => "object" === typeof elem && null !== elem && _io1(elem)) &&
      Array.isArray(input.metadata) &&
      input.metadata.every(
        (elem: any) => "object" === typeof elem && null !== elem && _io4(elem)
      ) &&
      "string" === typeof input.exportedAt &&
      "number" === typeof input.dbVersion &&
      "string" === typeof input.release;
    const _io1 = (input: any): boolean =>
      "string" === typeof input.id &&
      RegExp(/(.*)\x2d(.*)\x2d(.*)\x2d(.*)\x2d(.*)/).test(input.id) &&
      Array.isArray(input.authors) &&
      input.authors.every((elem: any) => "string" === typeof elem) &&
      "string" === typeof input.title &&
      (undefined === input.openlibrary ||
        ("object" === typeof input.openlibrary &&
          null !== input.openlibrary &&
          _io2(input.openlibrary))) &&
      (undefined === input.googlebooks ||
        ("object" === typeof input.googlebooks &&
          null !== input.googlebooks &&
          _io3(input.googlebooks))) &&
      ("review" === input.type || "book" === input.type) &&
      "string" === typeof input.createdAt &&
      "string" === typeof input.updatedAt &&
      (undefined === input.isbn13 || "string" === typeof input.isbn13);
    const _io2 = (input: any): boolean => "string" === typeof input.workId;
    const _io3 = (input: any): boolean => "string" === typeof input.volumeId;
    const _io4 = (input: any): boolean =>
      "string" === typeof input.key && "string" === typeof input.value;
    return (input: any): input is DatabaseSnapshot =>
      "object" === typeof input && null !== input && _io0(input);
  })()(data);
};
export const isValidGoodReadsDataRows = (data: unknown): data is GoodReadsDataRow[] => {
  return (() => {
    const _io0 = (input: any): boolean =>
      "string" === typeof input.Title &&
      "string" === typeof input.Author &&
      "string" === typeof input.ISBN &&
      "string" === typeof input.ISBN13 &&
      "string" === typeof input["My Rating"] &&
      "string" === typeof input["Exclusive Shelf"] &&
      "string" === typeof input["My Review"] &&
      "string" === typeof input["Private Notes"] &&
      "string" === typeof input["Date Added"];
    return (input: any): input is GoodReadsDataRow[] =>
      Array.isArray(input) &&
      input.every((elem: any) => "object" === typeof elem && null !== elem && _io0(elem));
  })()(data);
};
export const isValidStorygraphDataRows = (data: unknown): data is StorygraphDataRow[] => {
  return (() => {
    const _io0 = (input: any): boolean =>
      "string" === typeof input.Title &&
      "string" === typeof input.Authors &&
      "string" === typeof input["ISBN/UID"] &&
      "string" === typeof input["Read Status"] &&
      "string" === typeof input["Date Added"] &&
      "string" === typeof input["Star Rating"] &&
      "string" === typeof input.Review;
    return (input: any): input is StorygraphDataRow[] =>
      Array.isArray(input) &&
      input.every((elem: any) => "object" === typeof elem && null !== elem && _io0(elem));
  })()(data);
};
