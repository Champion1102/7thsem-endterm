# Composite Design Pattern, Adapter - Revision

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/z0fds2b3kxbz
Questions: 5 (max marks 12). Portal status: not submitted; no answers selected. The portal does not expose correct answers before submission.

Q1. Suppose an application expects:

```java
interface Payment {
    void pay(double amount);
}
```

but an existing class provides:

```java
class OldPayment {
    void makePayment(double amount) { }
}
```

Which pattern should be used to integrate `OldPayment` without modifying it?
A. Composite
B. Adapter
C. Singleton
D. Factory

Q2. Which of the following best represents the typical structure of the `Composite Pattern`?
A. Client → Adapter → Adaptee
B. Subject → Observer → Notification
C. Component → Leaf and Composite
D. Factory → Product → Builder

Q3. In an object-based `Adapter` implementation, the adapter usually maintains:
A. A reference to the adaptee
B. A list of child components
C. A collection of observers
D. A reference to the client

Q4. Consider:

```java
interface Employee {
    int getSalary();
}

class Developer implements Employee {
    private int salary;

    Developer(int salary) {
        this.salary = salary;
    }

    public int getSalary() {
        return salary;
    }
}

class Team implements Employee {
    private List<Employee> members = new ArrayList<>();

    public void add(Employee employee) {
        members.add(employee);
    }

    public int getSalary() {
        int total = 0;
        for (Employee employee : members) {
            total += employee.getSalary();
        }
        return total;
    }
}
```

Why can a `Team` contain both `Developer` objects and other `Team` objects?
A. Team extends Developer
B. Both Developer and Team implement Employee
C. Developer converts Team into Employee
D. Team automatically inherits all Developer objects

Q5. Consider:

```java
interface Notification {
    void send(String message);
}

class LegacySMS {
    void sendSMS(String message) {
        System.out.println("SMS: " + message);
    }
}
```

The following code is used:

```java
Notification n = new SMSAdapter(new LegacySMS());
n.send("Hello");
```

What should `SMSAdapter.send()` do?
A. Create another Notification object
B. Call sendSMS() on the wrapped LegacySMS object
C. Add LegacySMS as a child component
D. Replace the Notification interface
