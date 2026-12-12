# Design Patterns, Singleton, Factory - Revision

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/srcpugqtt1gt
Questions: 5 (max marks 13). Portal status: not submitted; no answers selected. The portal does not expose correct answers before submission.

Q1. Which access modifier must the constructor of a Singleton have so external classes cannot instantiate it with `new`?
A. default (package-private)
B. public
C. protected
D. private

Q2. Which statement best describes the intent of the `Factory Method` pattern?
A. Guarantee only one instance of a class exits
B. Define an interface for creating an object but let subclasses decide which concrete class to instantiate
C. Add additional responsibilities to an object dynamically at runtime without modifying its existing class or changing its underlying implementation
D. Provide a unified interface to a set of interfaces in a subsystem

Q3. Consider the following `Java` code:

```java
interface Notification {
    void notifyUser();
}

class EmailNotification implements Notification {
    public void notifyUser() { System.out.println("Email"); }
}

class SMSNotification implements Notification {
    public void notifyUser() { System.out.println("SMS"); }
}

class PushNotification implements Notification {
    public void notifyUser() { System.out.println("Push"); }
}

class NotificationFactory {
    public Notification createNotification(String channel) {
        if (channel == null || channel.isEmpty()) return null;
        switch (channel.toUpperCase()) {
            case "EMAIL": return new EmailNotification();
            case "SMS": return new SMSNotification();
            case "PUSH": return new PushNotification();
            default: return null;
        }
    }
}

public class Demo {
    public static void main(String[] args) {
        NotificationFactory f = new NotificationFactory();
        Notification n = f.createNotification("Push");
        n.notifyUser();
    }
}
```

What does the program print?
A. Email
B. SMS
C. Push
D. NullPointerException at runtime

Q4. In a well-designed `Factory Pattern`, the client code should primarily depend on:
A. The concrete product classes directly
B. The internal if/else or switch inside the factory
C. The abstract product type returned by the factory
D. The new keyword applied to each concrete product

Q5. Consider this classic Factory Method setup where the `subclass` decides the concrete product:

```java
abstract class Dialog {
    public void render() {
        Button okButton = createButton();
        okButton.onClick();
        okButton.render();
    }
    protected abstract Button createButton();
}

interface Button {
    void render();
    void onClick();
}

class WindowsButton implements Button {
    public void render() { System.out.println("Windows render"); }
    public void onClick() { System.out.println("Windows click"); }
}

class HtmlButton implements Button {
    public void render() { System.out.println("HTML render"); }
    public void onClick() { System.out.println("HTML click"); }
}

class WindowsDialog extends Dialog {
    protected Button createButton() { return new WindowsButton(); }
}

class HtmlDialog extends Dialog {
    protected Button createButton() { return new HtmlButton(); }
}

public class App {
    public static void main(String[] args) {
        Dialog dialog = new HtmlDialog();
        dialog.render();
    }
}
```

Which statement is `TRUE` about this design?
A. `Dialog.render()` violates the Factory Method pattern because it calls `createButton()` directly instead of creating the product itself.
B. `Dialog` depends only on the `Button` abstraction, while its subclass chooses the concrete `Button`; the program prints `HTML click` followed by `HTML render`.
C. The program will fail to compile because `createButton()` is `protected` and is called from `render()` without being overridden by the calling class.
D. Because `Dialog` is abstract, calling `dialog.render()` will throw an `AbstractMethodError` at runtime unless `render()` is also overridden in `HtmlDialog` to provide its own implementation.
