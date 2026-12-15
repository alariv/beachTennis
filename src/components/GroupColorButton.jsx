import { IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';

export default function GroupColorButton({ name, color, active = true, onChange }) {
  return (
    <IconButton
      component="label"
      aria-label={`${name} värvi muutmine`}
      sx={{
        position: 'relative',
        width: 34,
        height: 30,
        border: '1px solid',
        borderColor: color,
        borderRadius: 1,
        bgcolor: active ? color : 'transparent',
        color: active ? '#fff' : color,
        '&:hover': {
          bgcolor: active ? color : 'transparent',
          filter: 'brightness(0.9)',
        },
      }}
    >
      <EditIcon fontSize="small" />
      <input
        type="color"
        aria-label={`${name} värv`}
        value={color}
        onChange={(event) => onChange(event.target.value)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          padding: 0,
          opacity: 0,
          cursor: 'pointer',
        }}
      />
    </IconButton>
  );
}
