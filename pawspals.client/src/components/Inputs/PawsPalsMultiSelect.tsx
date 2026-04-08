import React from 'react';
import {
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Checkbox,
    ListItemText,
    Box,
    Chip,
    useTheme
} from '@mui/material';

interface PawsPalsMultiSelectProps {
    colors: {
        primary: { [key: number]: string};
        secondary: { [key: number]: string};
    };
    label: string;
    name: string;
    options: Array<{
        id: string | number;
        name: string;
        label: string;
    }>;
    selectedValues: string[];
    onChange: (name: string, value: string) => void;
}

const PawsPalsMultiSelect: React.FC<PawsPalsMultiSelectProps> = ({
    label,
    name,
    options = [],
    selectedValues = [],
    onChange
}) => {
    const theme = useTheme();
    const colors = theme.customColors;

    const handleChange = (event: { target: { value: any; }; }) => {
        const { value } = event.target;
        // Pass the new array back up to the parent controller
        onChange(name, typeof value === 'string' ? value.split(',') : value);
    };

    return (
        <FormControl fullWidth variant="filled" sx={{ bgcolor: theme.customColors.brandAccent, mb: 2 }}>
            <InputLabel id={`${name}-label`}>{label}</InputLabel>
            <Select
                labelId={`${name}-label`}
                id={name}
                multiple
                value={selectedValues}
                onChange={handleChange}
                renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => (
                        <Chip
                            key={value}
                            label={value}
                            size="small"
                            sx={{
                            bgcolor: theme.customColors.brandAccent,
                            color: theme.customColors.brandAccent,
                            fontWeight: 'bold',
                            fontFamily: '"Playfair Display", serif',
                            }}
                        />
                        ))}
                    </Box>
                )}
            >
                {options.map((option) => (
                    <MenuItem key={option.id} value={option.name} sx={{ py: 1 }}>
                        <Checkbox
                            checked={selectedValues.indexOf(option.name) > -1}
                            sx={{
                                color: colors.secondary[800],
                                '&.Mui-checked': { color: colors.secondary[500] }
                            }}
                        />
                        <ListItemText
                            primary={option.label}
                            //  primaryTypographyProps is deprecated, need to fix to prevent future errors
                            primaryTypographyProps={{
                                style: {
                                    fontFamily: '"Playfair Display", serif',
                                    color: selectedValues.indexOf(option.name) > -1 ? colors.secondary[500] : colors.silver,
                                    fontWeight: selectedValues.indexOf(option.name) > -1 ? 700 : 400
                                }
                            }}
                        />
                    </MenuItem>
                ))}
            </Select>
        </FormControl>
    );
};

export default PawsPalsMultiSelect;

