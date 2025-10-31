# Import from GoodReads CSV file

## Goal Description

GoodReads allows users to export their reading history as a CSV file on this page: https://www.goodreads.com/review/import.
We want to allow users importing this file into Den Stacks.
To do that, we will introduce a new page called `Import from GoodReads` with a URL "/import/goodreads".
This page will be an orphan: top nav menu will not have a link to it.
Add a link to this page to sitemap.xml.

## Example CSV file

```csv
Book Id,Title,Author,Author l-f,Additional Authors,ISBN,ISBN13,My Rating,Average Rating,Publisher,Binding,Number of Pages,Year Published,Original Publication Year,Date Read,Date Added,Bookshelves,Bookshelves with positions,Exclusive Shelf,My Review,Spoiler,Private Notes,Read Count,Owned Copies
1108522,"Ночной дозор (Дозоры, #1)",Sergei Lukyanenko,"Lukyanenko, Sergei",Sergei Lukyanenko,"=""5170254768""","=""9785170254767""",0,3.97,АСТ,Hardcover,381,2006,1998,,2025/10/02,,,read,НУ так себе,true,Private note,1,0
17725499,Трудно быть богом,Arkady Strugatsky,"Strugatsky, Arkady","Boris Strugatsky, Аркадий Стругацкий, Борис Стругацкий","=""""","=""""",0,4.12,,Unknown Binding,200,,1964,,2025/10/02,,,read,,,,1,0
12449718,"Дневной дозор (Дозоры, #2)",Sergei Lukyanenko,"Lukyanenko, Sergei",Vladimir Vasilev,"=""5170257155""","=""9785170257157""",0,4.07,АСТ: Транзиткнига,Hardcover,384,2006,2000,,2025/10/02,,,read,,,,1,0
49090884,Tender Is the Flesh,Agustina Bazterrica,"Bazterrica, Agustina",Sarah Moses,"=""""","=""""",0,3.77,Scribner,Paperback,209,2020,2017,,2025/10/02,,,read,,,,1,0
22877800,Shell Game,Philip K. Dick,"Dick, Philip K.",,"=""""","=""""",5,3.65,Citadel Twilight,Unknown Binding,14,,1954,,2025/04/09,,,read,,,,1,0
17206349,Tony and the Beetles,Philip K. Dick,"Dick, Philip K.",,"=""""","=""""",5,3.43,,Kindle Edition,25,,1953,,2025/03/30,,,read,,,,1,0
58727132,Eversion,Alastair Reynolds,"Reynolds, Alastair",,"=""0316462829""","=""9780316462822""",0,3.97,Orbit,Paperback,304,2022,2022,,2025/03/22,to-read,to-read (#23),to-read,,,,0,0
59366244,I’m Glad My Mom Died,Jennette McCurdy,"McCurdy, Jennette",,"=""1982185821""","=""9781982185824""",0,4.44,Simon & Schuster,Hardcover,304,2022,2022,,2025/03/02,to-read,to-read (#22),to-read,,,,0,0
4929,Kafka on the Shore,Haruki Murakami,"Murakami, Haruki",Philip Gabriel,"=""""","=""""",0,4.12,Vintage International,Paperback,467,2006,2002,,2025/03/02,to-read,to-read (#21),to-read,,,,1,0
4983,Kurt Vonnegut's Cat's Cradle,Harold Bloom,"Bloom, Harold","Terry Southern, David H. Goldsmith, James Lundquist, Lawrence R. Broer, Peter J. Reed, Loree Rackstraw, William S. Doxey, Jerome Klinkowitz, Richard Giannone, John L. Simons, Leonard Mustazza, Zoltan Ab di-Nagy, Peter Freese, Wendy B. Faris","=""0791071685""","=""9780791071687""",0,4.36,Chelsea House Publications,Paperback,258,2002,2002,,2025/02/27,to-read,to-read (#20),to-read,,,,0,0
340819,Blood Music,Greg Bear,"Bear, Greg",,"=""1596871067""","=""9781596871069""",3,3.84,Ibooks,Paperback,344,2002,1985,,2025/02/23,,,read,,,,1,0
99561,Looking for Alaska,John Green,"Green, John",,"=""1435249151""","=""9781435249158""",0,3.96,Speak,Paperback,221,2006,2005,,2025/02/21,to-read,to-read (#19),to-read,,,,0,0
37435,The Secret Life of Bees,Sue Monk Kidd,"Kidd, Sue Monk",,"=""0142001740""","=""9780142001745""",0,4.10,Penguin Books,Paperback,352,2003,2001,,2025/02/21,to-read,to-read (#18),to-read,,,,0,0
2165,The Old Man and the Sea,Ernest Hemingway,"Hemingway, Ernest",,"=""0684830493""","=""9780684830490""",0,3.81,Scribner,Hardcover,96,1996,1952,,2025/02/21,to-read,to-read (#17),to-read,,,,0,0
11588,"The Shining (The Shining, #1)",Stephen King,"King, Stephen",,"=""0450040186""","=""9780450040184""",0,4.28,New English Library,Mass Market Paperback,497,1980,1977,,2025/02/21,to-read,to-read (#16),to-read,,,,0,0
830502,It,Stephen King,"King, Stephen",,"=""0450411435""","=""9780450411434""",0,4.24,New English Library,Paperback,1184,1987,1986,,2025/02/21,to-read,to-read (#15),to-read,,,,0,0
4214,Life of Pi,Yann Martel,"Martel, Yann",,"=""0770430074""","=""9780770430078""",0,3.94,Seal Books,Paperback,460,2006,2001,,2025/02/21,to-read,to-read (#14),to-read,,,,0,0
44767458,Dune (Dune #1),Frank Herbert,"Herbert, Frank",,"=""059309932X""","=""9780593099322""",0,4.29,Ace,Hardcover,658,2019,1965,,2025/02/21,to-read,to-read (#13),to-read,,,,0,0
128029,A Thousand Splendid Suns,Khaled Hosseini,"Hosseini, Khaled",,"=""1594489505""","=""9781594489501""",0,4.45,Riverhead Books,Hardcover,372,2007,2007,,2025/02/21,to-read,to-read (#12),to-read,,,,0,0
320,One Hundred Years of Solitude,Gabriel García Márquez,"Márquez, Gabriel García",Gregory Rabassa,"=""""","=""""",0,4.12,Harper,Mass Market Paperback,417,2003,1967,,2025/02/21,to-read,to-read (#11),to-read,,,,0,0
5129,Brave New World,Aldous Huxley,"Huxley, Aldous",,"=""0060929871""","=""9780060929879""",0,3.99,HarperPerennial / Perennial Classics,Paperback,288,1998,1932,,2025/02/21,to-read,to-read (#10),to-read,,,,0,0
375802,"Ender’s Game (Ender's Saga, #1)",Orson Scott Card,"Card, Orson Scott",,"=""0812550706""","=""9780812550702""",0,4.31,Tor,Mass Market Paperback,324,2004,1985,,2025/02/21,,,read,,,,1,0
11,"The Hitchhiker’s Guide to the Galaxy (Hitchhiker's Guide to the Galaxy, #1)",Douglas Adams,"Adams, Douglas",,"=""""","=""""",0,4.22,Del Rey Books,Mass Market Paperback,216,2005,1979,,2025/02/21,to-read,to-read (#9),to-read,,,,0,0
865,The Alchemist,Paulo Coelho,"Coelho, Paulo",Alan R. Clarke,"=""0061122416""","=""9780061122415""",0,3.92,HarperCollins,Paperback,197,1993,1988,,2025/02/21,to-read,to-read (#8),to-read,,,,0,0
968,"The Da Vinci Code (Robert Langdon, #2)",Dan Brown,"Brown, Dan",,"=""""","=""""",0,3.93,Anchor,Paperback,489,2006,2003,,2025/02/21,to-read,to-read (#7),to-read,,,,0,0
4671,The Great Gatsby,F. Scott Fitzgerald,"Fitzgerald, F. Scott",,"=""0743273567""","=""9780743273565""",0,3.93,Scribner,Paperback,180,1925,1925,,2025/02/21,to-read,to-read (#6),to-read,,,,0,0
18405,Gone with the Wind,Margaret Mitchell,"Mitchell, Margaret",,"=""0446365386""","=""9780446365383""",0,4.31,Warner Books,Mass Market Paperback,1037,1993,1936,,2025/02/21,to-read,to-read (#5),to-read,,,,0,0
1885,Pride and Prejudice,Jane Austen,"Austen, Jane",Anna Quindlen,"=""1441341706""","=""9781441341709""",0,4.29,Modern Library,Paperback,279,2023,1813,,2025/02/21,to-read,to-read (#4),to-read,,,,0,0
2657,To Kill a Mockingbird,Harper Lee,"Lee, Harper",,"=""0060935464""","=""9780060935467""",0,4.26,Harper Perennial Modern Classics ,Paperback,323,2006,1960,,2025/02/21,to-read,to-read (#3),to-read,,,,0,0
7624,Lord of the Flies,William Golding,"Golding, William",,"=""0140283331""","=""9780140283334""",0,3.70,Penguin Books ,Paperback,182,1999,1954,,2025/02/21,to-read,to-read (#2),to-read,,,,0,0
14316,Black Swan Green,David Mitchell,"Mitchell, David",,"=""0812974018""","=""9780812974010""",0,3.98,Random House,Paperback,296,2007,2006,,2025/02/18,to-read,to-read (#1),to-read,,,,0,0
41821,The Gods Themselves,Isaac Asimov,"Asimov, Isaac",,"=""1857989341""","=""9781857989342""",4,4.09,Millenium,Paperback,288,2000,1972,,2022/02/02,,,read,,,,1,0
```

GoodReads can change the order of the columns.
The most important columns that we need are:

- Title
- ISBN (can be empty)
- My Rating (0 means no rating, max rating is 5)
- "My Review" and "Private Notes"
- Exclusive Shelf ("read" means it can be saved to our "My books" (read=1), "to-read" means it can be saved to our "Read Later", "currently-reading" means currently reading - They can't co-exist. Also there an be other shelves but we can ignore them).

## How the import should work

- Parsing CSV can require a library like "papaparse" which can increase the bundle size. Load it asynchronously when required.
- If ISBN exists, OpenLibrary has a special ISBN API for it: https://openlibrary.org/isbn/<isbn-id>.json (replace <isbn-id> with the ISBN). This will redirect to a book JSON response on OpenLibrary.
- If ISBN doesn't exist, we can use the title to search for it on OpenLibrary and in Google Books. Only use the book if the search response title equals to the book title from CSV.
- As part of the import, we should also import the book cover image. Look into the "loadBookData" from "src/pages/BookDetailsPage.tsx" on how we do this already.
- All "read" books should be saved to our "My books" (read=1), "to-read" and "currently-reading" books should be saved to our "Read Later" (later=1)
- "My review" if not empty, should be saved as a "ReviewRecord" into the database.
- Private notes are something new to the system now. See the instructions about it later.
- While the import is going, show progress bar similar to this: https://flowbite.com/docs/components/progress/

## Handling private notes

- Add an optional field "privateNoteGoodReads" to the "ReviewRecord" type in "src/services/database.ts"
- If during import "Private Notes" column is not empty, add a "privateNoteGoodReads" field to the "ReviewRecord" object.
- Update UI for "src/pages/BookDetailsPage.tsx": if "privateNoteGoodReads" is not empty, show it under the review using cursive font. Preface it with "Private note from Goodreads: "
- Do not change the UI for "src/pages/ReviewsPage.tsx"

## User Review Required

This is a significant change so we need to get approval from the user.
