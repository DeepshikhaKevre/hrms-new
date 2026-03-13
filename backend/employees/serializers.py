from rest_framework import serializers
from .models import Employee, Attendance
import re

class AttendanceSerializer(serializers.ModelSerializer):
    employee_name    = serializers.CharField(source='employee.full_name', read_only=True)
    employee_id_code = serializers.CharField(source='employee.employee_id', read_only=True)
    class Meta:
        model  = Attendance
        fields = ['id', 'employee', 'employee_name', 'employee_id_code', 'date', 'status', 'created_at']
        read_only_fields = ['id', 'created_at']
    def validate_status(self, value):
        if value not in ['Present', 'Absent']:
            raise serializers.ValidationError("Status must be 'Present' or 'Absent'.")
        return value
    def validate(self, data):
        employee = data.get('employee')
        date     = data.get('date')
        existing = Attendance.objects.filter(employee=employee, date=date)
        if self.instance:
            existing = existing.exclude(pk=self.instance.pk)
        if existing.exists():
            raise serializers.ValidationError(
                {'date': f"Attendance for this employee on {date} already exists."}
            )
        return data

class EmployeeSerializer(serializers.ModelSerializer):
    total_present    = serializers.IntegerField(read_only=True)
    total_absent     = serializers.IntegerField(read_only=True)
    attendance_count = serializers.SerializerMethodField()

    class Meta:
        model  = Employee
        fields = [
            'id', 'employee_id', 'full_name', 'email', 'department',
            'total_present', 'total_absent', 'attendance_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    def get_attendance_count(self, obj):
        return obj.attendance_set.count()
    def validate_email(self, value):
        pattern = r'^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$'
        if not re.match(pattern, value):
            raise serializers.ValidationError("Enter a valid email address.")
        existing = Employee.objects.filter(email=value)
        if self.instance:
            existing = existing.exclude(pk=self.instance.pk)
        if existing.exists():
            raise serializers.ValidationError("An employee with this email already exists.")

        return value

    def validate_employee_id(self, value):
        existing = Employee.objects.filter(employee_id=value)
        if self.instance:
            existing = existing.exclude(pk=self.instance.pk)
        if existing.exists():
            raise serializers.ValidationError("An employee with this ID already exists.")
        return value
    def validate_full_name(self, value):
        if len(value.strip()) < 2:
            raise serializers.ValidationError("Full name must be at least 2 characters.")
        return value.strip()

class EmployeeDetailSerializer(EmployeeSerializer):
    attendance_records = AttendanceSerializer(source='attendance_set', many=True, read_only=True)

    class Meta(EmployeeSerializer.Meta):
        fields = EmployeeSerializer.Meta.fields + ['attendance_records']
