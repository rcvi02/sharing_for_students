import { useEffect, useState, useCallback } from 'react';
import { notesService } from '../services/notesService.js';

const GUIDE_SUBJECTS = ['Example: Biology 101', 'Example: Macroeconomics', 'Example: Constitutional Law'];
const GUIDE_SEMESTERS = ['1', '2'];

export function useAcademicFacets() {
  const [facets, setFacets] = useState({
    subjects: [],
    semesters: [],
    universities: [],
    hasRealData: false,
  });

  const refreshFacets = useCallback(() => {
    notesService
      .facets()
      .then((res) => {
        if (res.data) setFacets(res.data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshFacets();
  }, [refreshFacets]);

  const isGuideOnly = !facets.hasRealData;
  return {
    subjects: isGuideOnly ? GUIDE_SUBJECTS : facets.subjects,
    semesters: facets.semesters.length > 0 ? facets.semesters : GUIDE_SEMESTERS,
    universities: facets.universities,
    isGuideOnly,
    refreshFacets,
  };
}
