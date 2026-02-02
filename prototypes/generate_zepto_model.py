import pandas as pd
import numpy as np

# Create dummy data for Zepto Cafe Variance Tracker
data = {
    'Store_ID': [f'MUM-DS-{i:03d}' for i in range(1, 21)],
    'Location': ['Andheri East', 'Powai', 'Bandra West', 'Lower Parel', 'Juhu'] * 4,
    'Daily_Orders': np.random.randint(200, 800, 20),
    'Milk_Input_Liters': np.random.uniform(50, 150, 20).round(1),
    'Coffee_Output_Cups': np.random.randint(300, 900, 20)
}

df = pd.DataFrame(data)

# Logic: 1 Cup requires ~0.15 Liters of milk (hypothetical)
# Theoretical Usage = Cups * 0.15
# Variance = Actual Input - Theoretical Usage

df['Theoretical_Milk_Liters'] = (df['Coffee_Output_Cups'] * 0.15).round(1)
df['Variance_Liters'] = (df['Milk_Input_Liters'] - df['Theoretical_Milk_Liters']).round(1)
df['Variance_%'] = ((df['Variance_Liters'] / df['Theoretical_Milk_Liters']) * 100).round(1)

# Status Flag
def get_status(variance):
    if abs(variance) > 10:
        return 'CRITICAL 🔴'
    elif abs(variance) > 5:
        return 'WARNING 🟡'
    else:
        return 'OPTIMAL 🟢'

df['Status'] = df['Variance_%'].apply(get_status)

# Sort by worst offenders
df = df.sort_values(by='Variance_%', ascending=False)

# Save to Excel
file_path = 'Zepto_Cafe_Variance_Tracker.xlsx'
df.to_excel(file_path, index=False)

print(f"File created: {file_path}")
