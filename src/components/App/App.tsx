import SearchBox from '../SearchBox/SearchBox';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchNotes } from '../../services/noteService';
import NoteList from '../NoteList/NoteList';
import Pagination from '../Pagination/Pagination';
import css from './App.module.css';
import { useState } from 'react';

function App() {
  const [currentPage, setCurrentPage] = useState(1);
  const [guery, setGuery] = useState('');

  const { data, isPending, isError } = useQuery({
    queryKey: ['notes', currentPage, guery],
    queryFn: () => fetchNotes(currentPage, guery),
    placeholderData: keepPreviousData,
  });
  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox />
        {data && data.totalPages > 1 && (
          <Pagination currentPage={currentPage} totalPages={data.totalPages} onPageChange={setCurrentPage} />
        )}
        <button className={css.button}>Create note +</button>
      </header>
      {isPending && <p>Loading notes...</p>}
      {isError && <p>Failed to load notes.</p>}
      {data && <NoteList notes={data.notes} />}
    </div>
  );
}

export default App;
