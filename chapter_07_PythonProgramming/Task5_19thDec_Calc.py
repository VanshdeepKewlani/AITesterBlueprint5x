class Calc:
    a = None
    b = None

    def __init__(self):
        print("Welcome to Python Calculator")

    def sum(self):
        self.a = int(input("Enter the first number: "))
        self.b = int(input("Enter the second number: "))
        print(f"The sum of {self.a} and {self.b} is {self.a + self.b}")

    def sub(self):
        self.a = int(input("Enter the first number: "))
        self.b = int(input("Enter the second number: "))
        print(f"The difference of {self.a} and {self.b} is {self.a - self.b}")

    def mul(self):
        self.a = int(input("Enter the first number: "))
        self.b = int(input("Enter the second number: "))
        print(f"The product of {self.a} and {self.b} is {self.a * self.b}")

    def div(self):
        self.a = int(input("Enter the dividend: "))
        self.b = int(input("Enter the divisor: "))
        if self.b == 0:
            print("Error: Division by zero is not allowed.")
            return
        quotient = self.a / self.b
        print(f"The quotient is {quotient}")

    def mod(self):
        self.a = int(input("Enter the first number: "))
        self.b = int(input("Enter the second number: "))
        if self.b == 0:
            print("Error: Modulus by zero is not allowed.")
            return
        print(f"The modulus of {self.a} and {self.b} is {self.a % self.b}")

    def power(self):
        self.a = int(input("Enter the base number: "))
        self.b = int(input("Enter the exponent: "))
        print(f"{self.a} raised to the power of {self.b} is {self.a ** self.b}")


CalcObj = Calc()

while True:
    print("\nSelect operation:")
    print("1. Addition")
    print("2. Subtraction")
    print("3. Multiplication")
    print("4. Division")
    print("5. Modulus")
    print("6. Power")
    print("7. Exit")

    choice = input("Enter choice (1/2/3/4/5/6/7): ")

    match choice:
        case '1':
            CalcObj.sum()
        case '2':
            CalcObj.sub()
        case '3':
            CalcObj.mul()
        case '4':
            CalcObj.div()
        case '5':
            CalcObj.mod()
        case '6':
            CalcObj.power()
        case '7':
            print("Exiting the calculator. Goodbye!")
            break
        case _:
            print("Invalid input. Please enter a number between 1 and 7.")