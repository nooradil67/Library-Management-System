import { Book } from '../types';
import {
  STORAGE_KEYS,
  getCollection,
  setCollection,
  subscribeToDbKey,
  generateLocalId,
} from './localStorageUtils';

/**
 * Subscribes to Books changes in localStorage.
 * Invokes callback immediately with initial data and on every subsequent change.
 */
export const subscribeToBooks = (
  callback: (books: Book[]) => void,
  onError?: (err: Error) => void
): (() => void) => {
  const fetchAndEmit = () => {
    try {
      const books = getCollection<Book>(STORAGE_KEYS.BOOKS);
      // Sort desc by createdAt
      books.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(books);
    } catch (err: any) {
      console.error('subscribeToBooks error:', err);
      if (onError) onError(err);
    }
  };

  // Immediate initial emit
  fetchAndEmit();

  // Listen to DB changes
  return subscribeToDbKey(STORAGE_KEYS.BOOKS, fetchAndEmit);
};

export const getAllBooks = async (): Promise<Book[]> => {
  const books = getCollection<Book>(STORAGE_KEYS.BOOKS);
  books.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return books;
};

export const getBookById = async (id: string): Promise<Book | null> => {
  const books = getCollection<Book>(STORAGE_KEYS.BOOKS);
  return books.find((b) => b.id === id) || null;
};

export const addBook = async (
  bookData: Omit<Book, 'id' | 'createdAt'> & { createdAt?: string }
): Promise<string> => {
  const books = getCollection<Book>(STORAGE_KEYS.BOOKS);
  const newId = generateLocalId('bk');

  const quantity = Math.max(1, Number(bookData.quantity) || 1);
  const availableCopies =
    bookData.availableCopies !== undefined
      ? Math.min(quantity, Math.max(0, Number(bookData.availableCopies)))
      : quantity;

  const newBook: Book = {
    ...bookData,
    id: newId,
    bookId: bookData.bookId || `BK-${newId.substring(newId.length - 4).toUpperCase()}`,
    quantity,
    availableCopies,
    publicationYear: Number(bookData.publicationYear) || new Date().getFullYear(),
    shelfNumber: bookData.shelfNumber || 'A-1',
    description: bookData.description || '',
    createdAt: bookData.createdAt || new Date().toISOString(),
  };

  books.unshift(newBook);
  setCollection(STORAGE_KEYS.BOOKS, books);
  return newId;
};

export const updateBook = async (
  id: string,
  bookData: Partial<Book>
): Promise<void> => {
  const books = getCollection<Book>(STORAGE_KEYS.BOOKS);
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) {
    throw new Error(`Book with id "${id}" not found.`);
  }

  const existing = books[index];
  const updatedQuantity =
    bookData.quantity !== undefined
      ? Math.max(1, Number(bookData.quantity))
      : existing.quantity;

  const updatedAvailable =
    bookData.availableCopies !== undefined
      ? Math.min(updatedQuantity, Math.max(0, Number(bookData.availableCopies)))
      : Math.min(updatedQuantity, existing.availableCopies);

  const updatedBook: Book = {
    ...existing,
    ...bookData,
    id, // preserve ID
    quantity: updatedQuantity,
    availableCopies: updatedAvailable,
    publicationYear:
      bookData.publicationYear !== undefined
        ? Number(bookData.publicationYear)
        : existing.publicationYear,
    updatedAt: new Date().toISOString(),
  };

  books[index] = updatedBook;
  setCollection(STORAGE_KEYS.BOOKS, books);
};

export const deleteBook = async (id: string): Promise<void> => {
  const books = getCollection<Book>(STORAGE_KEYS.BOOKS);
  const filtered = books.filter((b) => b.id !== id);
  setCollection(STORAGE_KEYS.BOOKS, filtered);
};

export const seedSampleBooks = async (): Promise<number> => {
  const sampleBooks: Array<Omit<Book, 'id' | 'createdAt'>> = [
    {
      bookId: 'BK-1001',
      title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
      author: 'Robert C. Martin',
      isbn: '978-0132350884',
      category: 'Computer Science',
      publisher: 'Prentice Hall',
      publicationYear: 2008,
      quantity: 5,
      availableCopies: 4,
      shelfNumber: 'CS-01',
      description: 'Even bad code can function. But if code isn\'t clean, it can bring a development organization to its knees.',
    },
    {
      bookId: 'BK-1002',
      title: 'Design Patterns: Elements of Reusable Object-Oriented Software',
      author: 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides',
      isbn: '978-0201633610',
      category: 'Software Engineering',
      publisher: 'Addison-Wesley',
      publicationYear: 1994,
      quantity: 4,
      availableCopies: 3,
      shelfNumber: 'SE-04',
      description: 'Captures a wealth of experience about the design of object-oriented software by four top designers.',
    },
    {
      bookId: 'BK-1003',
      title: 'Introduction to the Theory of Computation',
      author: 'Michael Sipser',
      isbn: '978-1133187790',
      category: 'Computer Science',
      publisher: 'Cengage Learning',
      publicationYear: 2012,
      quantity: 6,
      availableCopies: 6,
      shelfNumber: 'TH-02',
      description: 'Highly accessible introduction to formal languages, automata, computability, and computational complexity.',
    },
    {
      bookId: 'BK-1004',
      title: 'Software Engineering: A Practitioner\'s Approach',
      author: 'Roger S. Pressman, Bruce R. Maxim',
      isbn: '978-0078022128',
      category: 'Software Engineering',
      publisher: 'McGraw-Hill Education',
      publicationYear: 2019,
      quantity: 8,
      availableCopies: 7,
      shelfNumber: 'SE-01',
      description: 'The world’s leading textbook in software engineering, covering software validation, verification, and processes.',
    },
    {
      bookId: 'BK-1005',
      title: 'Database System Concepts',
      author: 'Abraham Silberschatz, Henry F. Korth, S. Sudarshan',
      isbn: '978-0078022159',
      category: 'Databases',
      publisher: 'McGraw-Hill',
      publicationYear: 2020,
      quantity: 4,
      availableCopies: 2,
      shelfNumber: 'DB-03',
      description: 'Presents the fundamental concepts of database management in an intuitive manner geared toward practical engineering.',
    },
    {
      bookId: 'BK-1006',
      title: 'Artificial Intelligence: A Modern Approach',
      author: 'Stuart Russell, Peter Norvig',
      isbn: '978-0134610993',
      category: 'Artificial Intelligence',
      publisher: 'Pearson',
      publicationYear: 2020,
      quantity: 5,
      availableCopies: 5,
      shelfNumber: 'AI-01',
      description: 'The standard and most comprehensive text in the field of Artificial Intelligence, search, logic, and neural networks.',
    },
  ];

  let added = 0;
  for (const book of sampleBooks) {
    await addBook(book);
    added++;
  }
  return added;
};
