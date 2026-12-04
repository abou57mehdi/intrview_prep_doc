### Q1. What is the difference between WHERE and HAVING?

Both filter data, but they are used at different stages.

- `WHERE` filters rows **before** grouping.
- `HAVING` filters groups **after** `GROUP BY`.

![](/img/9446486231.png)

### Q2. What is the difference between INNER JOIN, LEFT JOIN, and RIGHT JOIN?

`INNER JOIN` returns only matching rows from both tables. `LEFT JOIN` returns all rows from the left table plus matches from the right, and `RIGHT JOIN` returns all rows from the right table plus matches from the left.

### Q3. What is the difference between GROUP BY and ORDER BY?

`GROUP BY` groups rows that share the same value so aggregate functions can be applied, while `ORDER BY` sorts the result set in ascending or descending order.

### Q4. What is the difference between DELETE, TRUNCATE, and DROP?

All three remove something, but not at the same level.

- `DELETE` removes rows from a table.
- `TRUNCATE` removes all rows from a table very quickly.
- `DROP` removes the entire table itself.

### Q5. What is the difference between a Primary Key and a Foreign Key?

A primary key uniquely identifies each row in a table, while a foreign key creates a relationship between two tables by referencing a primary key or another unique key in another table.

### Q6. What is normalization in SQL?

Normalization is a database design technique used to reduce data redundancy and improve data integrity by splitting data into related tables.

**1NF** means each column should contain atomic values, with no repeating groups.

**2NF** means the table is in 1NF and every non-key column depends on the whole primary key.

**3NF** means the table is in 2NF and non-key columns should depend only on the primary key, not on other non-key columns.

**Atomic = one cell → one value.**

### Q8. What is a subquery?

A subquery is a query nested inside another SQL query. It can be used in clauses such as `WHERE`, `FROM`, or `SELECT` to provide a value or result set used by the main query.

### Q9. What are aggregate functions in SQL?

Aggregate functions perform a calculation on multiple rows and return a single result.

Common ones are:

- `COUNT()` → number of rows
- `SUM()` → total
- `AVG()` → average
- `MIN()` → smallest value
- `MAX()` → largest value

### Q10. What is an index in SQL?

![](/img/ff1fda800c.png)

An index is a database structure used to speed up data retrieval. It avoids scanning the entire table for many queries. However, indexes consume additional storage and can slow down write operations because they must also be maintained.

### Q11. What is a transaction in SQL? What does ACID mean?

A transaction is a set of database operations executed as one logical unit. Transactions follow ACID properties: Atomicity means all-or-nothing execution, Consistency keeps the database valid, Isolation controls concurrent transactions, and Durability ensures committed changes are permanently stored.

![](/img/d6c8bc46ac.png)

### Q12. What is the difference between CHAR and VARCHAR?

Both store text, but they handle length differently.

- `CHAR(n)` = fixed length
- `VARCHAR(n)` = variable length

### Q13. What is the difference between COUNT(*) and COUNT(column)?

`COUNT(*)` counts all rows in the result set, while `COUNT(column)` counts only the rows where that specific column is not `NULL`.

### Q14. What is the difference between NULL and 0 or an empty string?

`NULL` represents a missing or unknown value. It is different from `0`, which is a numeric value, and from an empty string, which is a known string with no characters. In SQL, we check `NULL` using `IS NULL` or `IS NOT NULL`.

### Q15. What is a view in SQL?

A view is a virtual table based on the result of a SQL query. It can simplify complex queries, improve readability, and restrict access to certain columns or rows. A normal view usually stores the query definition rather than duplicating the actual data.

### Q16. What is the difference between a stored procedure and a function?

A function usually returns a value and is often used inside SQL expressions, while a stored procedure is generally used to execute a sequence of database operations and can modify data. The exact capabilities depend on the database system.

### Q17. What is the difference between EXISTS and IN?

`IN` **= is this value in this list/set?**

`EXISTS` **= does at least one matching row exist?**

### Q18. What is the difference between DISTINCT and GROUP BY?

`DISTINCT` removes duplicate rows from a result set, while `GROUP BY` groups rows with the same values, usually to perform aggregate calculations such as `COUNT`, `SUM`, or `AVG`.

### Q20. What is a CTE in SQL?

A CTE, or Common Table Expression, is a temporary named result set defined using the `WITH` keyword. It exists only during the execution of the query and is mainly used to make complex queries more readable and modular.
