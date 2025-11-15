from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import authenticate
from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.utils import timezone
from .models import UserProfile, Department, StudentProfile, TeacherProfile

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        user = self.user
        
        try:
            profile = user.profile
            data['user'] = {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'role': profile.role,
            }
            
            # Add role-specific data
            if profile.role == 'student':
                try:
                    student_profile = profile.student_profile
                    data['user'].update({
                        'student_id': student_profile.student_id,
                        'semester': student_profile.semester,
                        'department': student_profile.department.name if student_profile.department else None,
                    })
                except StudentProfile.DoesNotExist:
                    pass
            elif profile.role == 'teacher':
                try:
                    teacher_profile = profile.teacher_profile
                    data['user'].update({
                        'employee_id': teacher_profile.employee_id,
                        'qualification': teacher_profile.qualification,
                        'department': teacher_profile.department.name if teacher_profile.department else None,
                    })
                except TeacherProfile.DoesNotExist:
                    pass
            elif profile.role == 'hod':
                try:
                    hod_department = profile.department_hod.first()
                    data['user'].update({
                        'department': hod_department.name if hod_department else None,
                    })
                except:
                    pass
                    
        except UserProfile.DoesNotExist:
            data['user'] = {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'role': 'student',  # default role
            }
        
        return data

class UserRegistrationSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)
    first_name = serializers.CharField(max_length=30)
    last_name = serializers.CharField(max_length=30)
    role = serializers.ChoiceField(choices=[
        ('student', 'Student'),
        ('teacher', 'Teacher'),
        ('hod', 'HOD'),
        ('admin', 'Admin')
    ])
    department_id = serializers.IntegerField(required=False, allow_null=True)
    
    # Student-specific fields
    student_id = serializers.CharField(max_length=20, required=False)
    semester = serializers.IntegerField(required=False, min_value=1, max_value=8)
    batch_year = serializers.IntegerField(required=False, min_value=2020, max_value=2030)
    enrollment_date = serializers.DateField(required=False)
    
    # Teacher-specific fields
    employee_id = serializers.CharField(max_length=20, required=False)
    qualification = serializers.CharField(max_length=100, required=False)
    experience_years = serializers.IntegerField(required=False, min_value=0, max_value=50)
    joining_date = serializers.DateField(required=False)
    
    def validate(self, attrs):
        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError("Passwords don't match")
        
        if User.objects.filter(username=attrs['username']).exists():
            raise serializers.ValidationError("Username already exists")
        
        if User.objects.filter(email=attrs['email']).exists():
            raise serializers.ValidationError("Email already exists")
        
        # Validate role-specific fields
        role = attrs['role']
        if role == 'student':
            if not attrs.get('student_id'):
                raise serializers.ValidationError("Student ID is required for students")
            if not attrs.get('semester'):
                raise serializers.ValidationError("Semester is required for students")
            if not attrs.get('department_id'):
                raise serializers.ValidationError("Department is required for students")
            if not attrs.get('batch_year'):
                raise serializers.ValidationError("Batch year is required for students")
            if not attrs.get('enrollment_date'):
                raise serializers.ValidationError("Enrollment date is required for students")
        elif role == 'teacher':
            if not attrs.get('employee_id'):
                raise serializers.ValidationError("Employee ID is required for teachers")
            if not attrs.get('qualification'):
                raise serializers.ValidationError("Qualification is required for teachers")
            if not attrs.get('department_id'):
                raise serializers.ValidationError("Department is required for teachers")
            if not attrs.get('experience_years'):
                raise serializers.ValidationError("Experience years is required for teachers")
            if not attrs.get('joining_date'):
                raise serializers.ValidationError("Joining date is required for teachers")
        elif role == 'hod':
            if not attrs.get('department_id'):
                raise serializers.ValidationError("Department is required for HOD")
        # Admin role doesn't require department
        
        return attrs
    
    def create(self, validated_data):
        # Create Django User
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data['first_name'],
            last_name=validated_data['last_name']
        )
        
        # Create UserProfile
        profile = UserProfile.objects.create(
            user=user,
            role=validated_data['role']
        )
        
        # Create role-specific profiles
        role = validated_data['role']
        department = None
        if validated_data.get('department_id'):
            try:
                department = Department.objects.get(id=validated_data['department_id'])
            except Department.DoesNotExist:
                pass
        
        if role == 'student':
            StudentProfile.objects.create(
                user_profile=profile,
                student_id=validated_data['student_id'],
                semester=validated_data['semester'],
                department=department,
                batch_year=validated_data['batch_year'],
                enrollment_date=validated_data['enrollment_date']
            )
        elif role == 'teacher':
            TeacherProfile.objects.create(
                user_profile=profile,
                employee_id=validated_data['employee_id'],
                qualification=validated_data['qualification'],
                department=department,
                experience_years=validated_data['experience_years'],
                joining_date=validated_data['joining_date']
            )
        elif role == 'hod' and department:
            department.hod = profile
            department.save()
        # Admin role doesn't need additional profile creation
        
        return user

class UserProfileSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()
    department = serializers.SerializerMethodField()
    
    class Meta:
        model = UserProfile
        fields = ['id', 'user', 'role', 'phone', 'address', 'date_of_birth', 'department', 'created_at']
        read_only_fields = ['id', 'created_at']
    
    def get_user(self, obj):
        return {
            'id': obj.user.id,
            'username': obj.user.username,
            'email': obj.user.email,
            'first_name': obj.user.first_name,
            'last_name': obj.user.last_name,
            'full_name': obj.user.get_full_name(),
        }
    
    def get_department(self, obj):
        # Check if user has student profile
        if hasattr(obj, 'student_profile') and obj.student_profile:
            return {
                'id': obj.student_profile.department.id,
                'name': obj.student_profile.department.name,
                'code': obj.student_profile.department.code,
            }
        # Check if user has teacher profile
        elif hasattr(obj, 'teacher_profile') and obj.teacher_profile:
            return {
                'id': obj.teacher_profile.department.id,
                'name': obj.teacher_profile.department.name,
                'code': obj.teacher_profile.department.code,
            }
        # Check if user is HOD and has department assigned
        elif obj.role == 'hod':
            department = obj.department_hod.first()
            if department:
                return {
                    'id': department.id,
                    'name': department.name,
                    'code': department.code,
                }
        return None

class DepartmentSerializer(serializers.ModelSerializer):
    hod = UserProfileSerializer(read_only=True)
    student_count = serializers.SerializerMethodField()
    teacher_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Department
        fields = ['id', 'name', 'code', 'description', 'hod', 'student_count', 'teacher_count', 'created_at']
    
    def get_student_count(self, obj):
        return obj.students.count()
    
    def get_teacher_count(self, obj):
        return obj.teachers.count()

class StudentProfileSerializer(serializers.ModelSerializer):
    user_profile = UserProfileSerializer(read_only=True)
    department = serializers.SerializerMethodField()
    
    class Meta:
        model = StudentProfile
        fields = ['id', 'user_profile', 'student_id', 'department', 'semester', 'batch_year', 'enrollment_date']
    
    def get_department(self, obj):
        if obj.department:
            return {
                'id': obj.department.id,
                'name': obj.department.name,
                'code': obj.department.code,
            }
        return None

class TeacherProfileSerializer(serializers.ModelSerializer):
    user_profile = UserProfileSerializer(read_only=True)
    department = serializers.SerializerMethodField()
    
    class Meta:
        model = TeacherProfile
        fields = ['id', 'user_profile', 'employee_id', 'department', 'qualification', 'experience_years', 'joining_date']
    
    def get_department(self, obj):
        if obj.department:
            return {
                'id': obj.department.id,
                'name': obj.department.name,
                'code': obj.department.code,
            }
        return None

class AdminUserSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()
    department = serializers.SerializerMethodField()
    student_profile = StudentProfileSerializer(read_only=True)
    teacher_profile = TeacherProfileSerializer(read_only=True)
    
    # Fields for user creation/update
    username = serializers.CharField(write_only=True, required=False, allow_blank=True)
    email = serializers.EmailField(write_only=True, required=False, allow_blank=True)
    first_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    last_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)
    
    # Role-specific fields
    department_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    student_id = serializers.CharField(write_only=True, required=False, allow_blank=True)
    semester = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    year_of_admission = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    batch_year = serializers.IntegerField(write_only=True, required=False, allow_null=True)  # Alias for year_of_admission
    employee_id = serializers.CharField(write_only=True, required=False, allow_blank=True)
    
    class Meta:
        model = UserProfile
        fields = [
            'id', 'user', 'role', 'phone', 'department', 'created_at',
            'student_profile', 'teacher_profile',
            'username', 'email', 'first_name', 'last_name', 'password',
            'department_id', 'student_id', 'semester', 'year_of_admission', 'batch_year', 'employee_id'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_user(self, obj):
        return {
            'id': obj.user.id,
            'username': obj.user.username,
            'email': obj.user.email,
            'first_name': obj.user.first_name,
            'last_name': obj.user.last_name,
            'full_name': obj.user.get_full_name(),
        }
    
    def get_department(self, obj):
        # Check if user has student profile
        if hasattr(obj, 'student_profile') and obj.student_profile:
            return {
                'id': obj.student_profile.department.id,
                'name': obj.student_profile.department.name,
                'code': obj.student_profile.department.code,
            }
        # Check if user has teacher profile
        elif hasattr(obj, 'teacher_profile') and obj.teacher_profile:
            return {
                'id': obj.teacher_profile.department.id,
                'name': obj.teacher_profile.department.name,
                'code': obj.teacher_profile.department.code,
            }
        # Check if user is HOD and has department assigned
        elif obj.role == 'hod':
            department = obj.department_hod.first()
            if department:
                return {
                    'id': department.id,
                    'name': department.name,
                    'code': department.code,
                }
        return None
    
    def create(self, validated_data):
        # Extract user data
        user_data = {
            'username': validated_data.pop('username'),
            'email': validated_data.pop('email'),
            'first_name': validated_data.pop('first_name'),
            'last_name': validated_data.pop('last_name'),
        }
        password = validated_data.pop('password', 'defaultpassword123')
        
        # Create Django User
        user = User.objects.create_user(
            username=user_data['username'],
            email=user_data['email'],
            first_name=user_data['first_name'],
            last_name=user_data['last_name'],
            password=password
        )
        
        # Create UserProfile
        profile = UserProfile.objects.create(
            user=user,
            role=validated_data['role'],
            phone=validated_data.get('phone', ''),
        )
        
        # Handle role-specific profiles
        department_id = validated_data.get('department_id')
        department = None
        if department_id:
            try:
                department = Department.objects.get(id=department_id)
            except Department.DoesNotExist:
                pass
        
        if validated_data['role'] == 'student':
            # Get the year value from either year_of_admission or batch_year
            year_value = validated_data.get('year_of_admission') or validated_data.get('batch_year')
            
            StudentProfile.objects.create(
                user_profile=profile,
                student_id=validated_data.get('student_id', ''),
                semester=validated_data.get('semester'),
                department=department,
                batch_year=year_value,
                enrollment_date=timezone.now().date()
            )
        elif validated_data['role'] == 'teacher':
            TeacherProfile.objects.create(
                user_profile=profile,
                employee_id=validated_data.get('employee_id', ''),
                qualification='Bachelor\'s Degree',  # Default value
                department=department,
                experience_years=0,  # Default value
                joining_date=timezone.now().date()
            )
        elif validated_data['role'] == 'hod' and department:
            department.hod = profile
            department.save()
        
        return profile
    
    def update(self, instance, validated_data):
        # Update Django User
        user = instance.user
        if 'username' in validated_data:
            user.username = validated_data['username']
        if 'email' in validated_data:
            user.email = validated_data['email']
        if 'first_name' in validated_data:
            user.first_name = validated_data['first_name']
        if 'last_name' in validated_data:
            user.last_name = validated_data['last_name']
        if 'password' in validated_data and validated_data['password']:
            user.set_password(validated_data['password'])
        user.save()
        
        # Update UserProfile
        if 'role' in validated_data:
            instance.role = validated_data['role']
        if 'phone' in validated_data:
            instance.phone = validated_data['phone']
        instance.save()
        
        # Handle role-specific profiles
        department_id = validated_data.get('department_id')
        department = None
        if department_id:
            try:
                department = Department.objects.get(id=department_id)
            except Department.DoesNotExist:
                pass
        
        # Update or create student profile
        if validated_data.get('role') == 'student':
            # Get the year value from either year_of_admission or batch_year
            year_value = validated_data.get('year_of_admission') or validated_data.get('batch_year')
            
            student_profile, created = StudentProfile.objects.get_or_create(
                user_profile=instance,
                defaults={
                    'student_id': validated_data.get('student_id', ''),
                    'semester': validated_data.get('semester'),
                    'department': department,
                    'batch_year': year_value,
                    'enrollment_date': timezone.now().date()
                }
            )
            if not created:
                if 'student_id' in validated_data:
                    student_profile.student_id = validated_data['student_id']
                if 'semester' in validated_data:
                    student_profile.semester = validated_data['semester']
                if department:
                    student_profile.department = department
                if year_value is not None:
                    student_profile.batch_year = year_value
                student_profile.save()
        
        # Update or create teacher profile
        elif validated_data.get('role') == 'teacher':
            teacher_profile, created = TeacherProfile.objects.get_or_create(
                user_profile=instance,
                defaults={
                    'employee_id': validated_data.get('employee_id', ''),
                    'qualification': 'Bachelor\'s Degree',
                    'department': department,
                    'experience_years': 0,
                    'joining_date': timezone.now().date()
                }
            )
            if not created:
                if 'employee_id' in validated_data:
                    teacher_profile.employee_id = validated_data['employee_id']
                if department:
                    teacher_profile.department = department
                teacher_profile.save()
        
        return instance
