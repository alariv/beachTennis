export default function BackupFileInput({ fileRef, onImport }) {
  return (
    <input
      ref={fileRef}
      hidden
      type="file"
      accept="application/json"
      onChange={(event) => {
        const file = event.target.files?.[0];
        if (file) onImport(file);
        event.target.value = '';
      }}
    />
  );
}
