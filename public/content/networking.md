**Q1. What happens when you type google.com in a browser?**

The browser finds the IP address of google.com using DNS, opens a connection to that IP, secures it with TLS, sends an HTTP request, and renders the response.

![](/img/50f3b4f4a9.png)

### 1. Recursive resolver

It's a DNS server that does the searching on your behalf. Your computer doesn't walk the DNS hierarchy itself. It asks one server, "what's the IP of google.com?", and that server does all the work and brings back the final answer**.**

![](/img/f18f8bc641.png)

### 2. Root server

The root servers are the top of the DNS hierarchy. There are 13 root server addresses (A to M), each served by hundreds of machines worldwide.

![](/img/b44cdf2e07.png)

3. The 3-way handshake (SYN, SYN-ACK, ACK) :

![](/img/796ed8317d.png)

**Q2. OSI model: what are the layers and an example of each?**

Layer 7 Application (HTTP, DNS), 6 Presentation (TLS, encoding), 5 Session, 4 Transport (TCP/UDP), 3 Network (IP, routers), 2 Data Link (Ethernet, MAC, switches), 1 Physical. In practice I work with the 4-layer TCP/IP model, and I use the OSI layers to locate where a problem is.

![](/img/ee634c4084.png)

**Q3. TCP vs UDP: when do you use each?**

TCP is connection-oriented and reliable, with ordering, retransmission and flow control, so I use it for HTTP, SSH and databases. UDP is connectionless with no delivery guarantee but lower latency, so it fits DNS, streaming and VoIP. QUIC (HTTP/3) is built on top of UDP.

**Q4. Explain the TCP 3-way handshake.**

The client sends a SYN, the server answers with a SYN-ACK, and the client sends an ACK. After that the connection is established and data can flow. Closing the connection uses FIN and ACK in both directions.

**Q5. What is subnetting, and how many usable hosts are in a /24?**

Subnetting splits a network into smaller ones using the subnet mask. Usable hosts = 2^(32 − prefix) − 2, so a /24 gives 254 (256 minus the network and broadcast addresses). Cloud providers like AWS and OCI reserve a few more addresses per subnet.

### Q6. What are the private IP ranges? Private IPs are address ranges reserved for internal networks. They are not routable on the public internet, so many networks can reuse them.

| Range | CIDR | Typical use |
| --- | --- | --- |
| 10.0.0.0 to 10.255.255.255 | `10.0.0.0/8` | Large networks, cloud VPC/VCN |
| 172.16.0.0 to 172.31.255.255 | `172.16.0.0/12` | Medium networks, Docker default (172.17.0.0/16) |
| 192.168.0.0 to 192.168.255.255 | `192.168.0.0/16` | Home and small office networks |

**Q7. What is NAT, and why is it used?**

NAT translates private IPs to a public IP so internal hosts can reach the internet. With PAT, many private hosts share one public IP using different ports. In the cloud, a NAT gateway lets instances in a private subnet go out without being reachable from outside.

![](/img/ed880812f2.png)
