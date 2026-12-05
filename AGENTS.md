# Architecture rules

- Parse pasted Redis connections in a pure utility using the native URL parser, and populate only Redis access fields through the existing card change handler; this preserves project saving and unrelated credentials.