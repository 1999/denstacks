import React from "react";
import { Link } from "react-router-dom";
import { type BookRecord } from "../services/database";
import { formatAuthors, generateBookUrl } from "../utils/format";
import { BookCover } from "./BookCover";

interface BookGridItemProps {
  book: BookRecord;
  fallbackColor?: "sage" | "burgundy" | "brown";
}

export const BookGridItem: React.FC<BookGridItemProps> = ({ book, fallbackColor = "brown" }) => {
  return (
    <Link
      to={generateBookUrl(book)}
      className="group flex flex-col space-y-3 transition-transform duration-200 ease-out hover:-translate-y-1"
    >
      <BookCover
        coverUrl={book.cover}
        title={book.title}
        authors={book.authors}
        fallbackColor={fallbackColor}
      />
      <div className="flex flex-col">
        <h3 className="text-library-brown-900 group-hover:text-library-burgundy-700 line-clamp-2 font-serif text-sm leading-tight font-bold transition-colors">
          {book.title}
        </h3>
        <p className="text-library-brown-500 mt-1 line-clamp-1 text-xs italic">
          {formatAuthors(book.authors)}
        </p>
      </div>
    </Link>
  );
};
