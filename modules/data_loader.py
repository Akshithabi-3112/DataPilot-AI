import pandas as pd


def get_excel_sheet_names(uploaded_file):
    excel_file = pd.ExcelFile(uploaded_file)
    return excel_file.sheet_names


def load_dataset(uploaded_file, sheet_name=None):
    file_name = getattr(uploaded_file, "name", getattr(uploaded_file, "filename", "")).lower()
    file_obj = getattr(uploaded_file, "file", uploaded_file)

    if file_name.endswith(".csv"):
        df = pd.read_csv(file_obj)
        return df, "CSV", None

    if file_name.endswith(".xlsx"):
        excel_file = pd.ExcelFile(file_obj)
        if sheet_name is None:
            sheet_name = excel_file.sheet_names[0]
        df = pd.read_excel(excel_file, sheet_name=sheet_name)
        return df, "Excel", sheet_name

    raise ValueError("Unsupported file format. Please upload a CSV or XLSX file.")


def prepare_data(df):
    df = df.copy()

    for col in df.columns:
        if df[col].dtype == "object":
            converted_col = pd.to_numeric(df[col], errors="coerce")
            valid_ratio = converted_col.notna().sum() / len(df)

            if valid_ratio > 0.8:
                df[col] = converted_col

    return df
