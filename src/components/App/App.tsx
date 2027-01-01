import { keepPreviousData, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchNotes, deleteNote } from '../../services/noteService';
import NoteList from '../NoteList/NoteList';
import Pagination from '../Pagination/Pagination';
import { useDebouncedCallback } from 'use-debounce';
import SearchBox from '../SearchBox/SearchBox';
import { useState } from 'react';
import css from './App.module.css';

function App() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isPending, isError } = useQuery({
    queryKey: ['notes', currentPage, searchQuery],
    queryFn: () => fetchNotes(currentPage, searchQuery),
    placeholderData: keepPreviousData,
  });

  const queryClient = useQueryClient();

  const deleteNoteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: ['notes'],
      });
    },
    onError: (error) => {
      console.error('Failed to delete note:', error);
    },
  });

  const handleSearch = useDebouncedCallback((value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  }, 300);

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox onSearch={handleSearch} />
        {data && data.totalPages > 1 && (
          <Pagination currentPage={currentPage} totalPages={data.totalPages} onPageChange={setCurrentPage} />
        )}
        <button className={css.button}>Create note +</button>
      </header>
      {isPending && <p>Loading notes...</p>}
      {isError && <p>Failed to load notes.</p>}
      {deleteNoteMutation.isError && <p role="alert">Failed to delete note. Please try again.</p>}
      {data && <NoteList notes={data.notes} onDelete={deleteNoteMutation.mutate} />}
    </div>
  );
}

export default App;
