# Sequence Diagram in UML, UML Diagrams, Actors, Boundaries - Revision

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/q8fcmvaq35ok
Questions: 5 (max marks 10). Portal status: not submitted; no answers selected. The portal does not expose correct answers before submission.

Q1. An AuthService calls its own internal `validateToken()` method mid-flow. How is this drawn?
A. A synchronous arrow to the Database lifeline
B. A synchronous arrow back to its own lifeline
C. A dashed return arrow to the User
D. A new lifeline is created for validateToken()

Q2. What does an activation bar on a lifeline indicate in a `sequence diagram`?
A. The total lifespan of the object from creation to garbage collection
B. The period during which that object is processing a message
C. The number of times the object has been instantiated
D. A permanent reference the object holds to another class

Q3. A user clicks "Place Order" and the app waits for payment confirmation before showing a success screen.

What `message` type best represents the payment call?
A. Asynchronous message — the app continues without waiting
B. Synchronous message — the app waits for the response
C. A self message on the app's own lifeline
D. A return message from the user

Q4. How does a use case diagram relate to a `sequence diagram`?
A. They both describe the same system behavior
B. A use case shows what the system does; a sequence shows how
C. A use case shows method calls; a sequence shows class structure
D. A sequence replaces use cases when modeling system behavior

Q5. A background notification is sent while the app immediately continues its next step without waiting for any response.

Which `message` type and notation is correct?
A. Synchronous message — solid arrow with a filled arrowhead
B. Return message — dashed arrow back to the caller
C. Asynchronous message — solid arrow with an open arrowhead
D. Self message — an arrow looping back to the same lifeline
