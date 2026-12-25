**Q1. What is Nginx?**

Nginx is a high-performance web server that can also act as a reverse proxy, load balancer and HTTP cache. It uses an event-driven, non-blocking architecture to handle many concurrent connections.

![](/img/f7d43cd444.png)

**Q2. What is a reverse proxy, and how does it differ from a forward proxy?**

A reverse proxy receives client requests and forwards them to backend servers, providing TLS termination, load balancing and caching. A forward proxy sits in front of clients and sends requests to the internet on their behalf.

![](/img/7c3a4cb935.png)

**Q3. How does Nginx handle many connections?**

![](/img/8beeb35e7b.png)

**Q4. In Nginx, how does adding a path to** `proxy_pass` **affect the URL sent to the backend?**

Without a path (`http://backend`), Nginx forwards the request path unchanged. With a path, even just `/` (`http://backend/`), it replaces the part matched by `location` with that path. So inside `location /api/`, a request to `/api/users` reaches the backend as `/api/users` in the first case and `/users` in the second.

![Diagram showing how Nginx proxy_pass handles URL rewriting when forwarding requests to a backend server. On top, show an example without a path in proxy_pass (e.g., location /api/ forwarding to http://backend) where the request URL /api/users is passed unchanged to the backend as /api/users. On the bottom, show an example with a path in proxy_pass (e.g., location /api/ forwarding to http://backend/) where the matched /api/ prefix is replaced, resulting in the backend receiving /users. Clean, clear flowchart style comparing both scenarios side-by-side or stacked.](/img/2442b46949.jpg)

**A** `location` **block tells Nginx what to do with requests whose URL path matches it.**

**Q5. How does Nginx choose a** `location` **block?**

![](/img/e0b9ef44bb.png)

An exact match (`=`) wins first. Otherwise Nginx finds the longest matching prefix. If it is marked `^~`, it is used. If not, Nginx tries the regex locations in file order and uses the first match, falling back to the longest prefix if none match.

**Q6. Why do we set** `X-Forwarded-For` **and** `X-Forwarded-Proto`**?**
