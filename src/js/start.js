/* Preview settings: switch between the sample student and an empty profile. */
$('student-preview').addEventListener('change',ev=>{closeAccountMenu();if(ev.target.value==='new'){startFirst(String(data.current_school_year||11));onboarding();}else returningPreview();window.scrollTo(0,0);});
/* Changing grade starts a new student, so the menu says so. */
$('grade-preview').addEventListener('change',()=>{$('student-preview').value='new';closeAccountMenu();});
/* Open the returning-student preview. */
returningPreview();
