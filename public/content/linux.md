### Q1. What is Linux, and what is a Linux distribution?

Linux is an open-source operating system kernel that manages hardware resources, processes, memory, and devices. A Linux distribution combines the Linux kernel with system utilities, package managers, and other software to provide a complete operating system.

### Q2. What is the difference between a process and a thread?

A process is an independent running program with its own memory space, while a thread is an execution unit within a process. Threads in the same process share memory and resources, which makes communication between them faster, but also requires synchronization.

![](/img/d688056db4.png)

### Q3. How do you check running processes in Linux?

I can use `ps` to inspect running processes and `top` or `htop` for real-time CPU and memory usage. I often combine `ps aux` with `grep` to find a specific process.

### Q4. How do you kill a process in Linux?

I normally use `kill <PID>` first because it sends `SIGTERM` and allows the process to shut down gracefully. If the process does not respond, I can use `kill -9 <PID>`, which sends `SIGKILL` and forces termination.

### Q5. What are Linux file permissions?

Linux file permissions define what the owner, group, and other users can do with a file. The main permissions are read, write, and execute, and they can be changed using `chmod`.

### Q6. What is the difference between chmod and chown?

**chmod = change permissions**

**chown = change ownership**

### Q7. What are users, groups, root, and sudo in Linux?

![](/img/d8a2b714e9.png)

### Q8. How do you inspect files and logs in Linux?

![](/img/48dd538ca1.png)

### Q9. What are pipes and redirection in Linux?

`|` **= command → command**

```
>   = redirect output to a file and overwrite
>>  = redirect output to a file and append
```

### Q10. What is an environment variable in Linux?

**Environment variable = process configuration stored as key-value data.**

### Q11. What is the difference between a hard link and a symbolic link?

A symbolic link points to another file path, while a hard link points to the same underlying inode and data. If the original file is deleted, a symbolic link can break, while a hard link still works as long as another hard link exists.

### Q12. What is a service/daemon, and how does systemctl work?

A daemon is a background process that runs independently of a terminal session. On systemd-based Linux systems, services are managed using `systemctl`, which can start, stop, restart, enable, and check the status of services.

### Q13. How do you check disk and memory usage in Linux?

I use `df -h` to check filesystem disk usage, `du -sh` to check the size of specific directories, and `free -h` to check RAM usage. For real-time monitoring per process, I use `top` or `htop`.

### Q14. How do you check ports and network connections in Linux?

I use `ss` to inspect listening ports and active network connections, `curl` to test HTTP endpoints, and `ping` to test basic network connectivity.

### Q15. What happens when you run a command in the Linux shell?

![](/img/577f745cc6.png)

### Q18. What is the difference between grep, find, and locate?

They all help you search, but for different things.

- `grep` searches **inside file contents**
- `find` searches for files/directories by name, type, size, etc.
- `locate` searches file paths using a prebuilt database, so it is usually faster

### Q19. What is the difference between apt, yum/dnf, and rpm?

**Ubuntu/Debian → apt**

**Fedora/RHEL → dnf/yum**

**RPM package file → rpm**
